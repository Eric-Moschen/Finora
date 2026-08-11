import { ConflictException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { hash } from 'argon2';
import { PasswordResetToken, RefreshToken, User } from '@/database/entities';
import { CategoriesService } from '../../categories/categories.service';
import { AuthService } from '../auth.service';

jest.mock('argon2', () => ({
  hash: jest.fn().mockResolvedValue('hashed-password'),
  verify: jest.fn(),
}));

type MockRepository = {
  findOne: jest.Mock;
  create: jest.Mock;
  save: jest.Mock;
  update?: jest.Mock;
  delete?: jest.Mock;
};

type MockCategoriesService = {
  createDefaultCategory: jest.Mock;
};

describe('AuthService', () => {
  let service: AuthService;
  let usersRepository: MockRepository;
  let refreshTokensRepository: MockRepository;
  let categoriesService: MockCategoriesService;

  const mockUser = {
    id: '123e4567-e89b-42d3-a456-426614174000',
    email: 'test@example.com',
    passwordHash: 'hashed-password',
    fullName: 'Test User',
    loginAttempts: 0,
    lockedUntil: null,
    emailVerified: false,
  } as User;

  beforeEach(async () => {
    usersRepository = {
      findOne: jest.fn(),
      create: jest.fn(),
      save: jest.fn(),
    };

    refreshTokensRepository = {
      findOne: jest.fn(),
      create: jest.fn(),
      save: jest.fn(),
      update: jest.fn(),
    };

    categoriesService = {
      createDefaultCategory: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AuthService,
        {
          provide: getRepositoryToken(User),
          useValue: usersRepository,
        },
        {
          provide: getRepositoryToken(RefreshToken),
          useValue: refreshTokensRepository,
        },
        {
          provide: getRepositoryToken(PasswordResetToken),
          useValue: {
            findOne: jest.fn(),
            create: jest.fn(),
            save: jest.fn(),
            delete: jest.fn(),
          },
        },
        {
          provide: JwtService,
          useValue: {
            sign: jest.fn().mockReturnValue('mock-token'),
            verify: jest.fn(),
          },
        },
        {
          provide: ConfigService,
          useValue: {
            get: jest.fn((key: string, fallback?: string) => {
              const config: Record<string, string> = {
                JWT_SECRET: 'test-secret',
                JWT_REFRESH_SECRET: 'test-refresh-secret',
                JWT_EXPIRATION: '3600',
                JWT_REFRESH_EXPIRATION: '604800',
              };
              return config[key] ?? fallback;
            }),
          },
        },
        {
          provide: CategoriesService,
          useValue: categoriesService,
        },
      ],
    }).compile();

    service = module.get<AuthService>(AuthService);
  });

  describe('register', () => {
    it('registers a new user, creates the default category, and returns tokens', async () => {
      usersRepository.findOne.mockResolvedValue(null);
      usersRepository.create.mockReturnValue(mockUser);
      usersRepository.save.mockResolvedValue(mockUser);
      refreshTokensRepository.create.mockReturnValue({} as RefreshToken);
      refreshTokensRepository.save.mockResolvedValue({} as RefreshToken);
      categoriesService.createDefaultCategory.mockResolvedValue({} as any);

      await expect(
        service.register({
          email: mockUser.email,
          password: 'TestPassword@123',
          fullName: mockUser.fullName,
        }),
      ).resolves.toEqual({
        accessToken: 'mock-token',
        refreshToken: 'mock-token',
        user: {
          id: mockUser.id,
          email: mockUser.email,
          fullName: mockUser.fullName,
        },
      });

      expect(hash).toHaveBeenCalledWith('TestPassword@123');
      expect(usersRepository.create).toHaveBeenCalledWith({
        email: mockUser.email,
        passwordHash: 'hashed-password',
        fullName: mockUser.fullName,
        emailVerified: false,
      });
      expect(categoriesService.createDefaultCategory).toHaveBeenCalledWith(mockUser.id);
    });

    it('throws ConflictException if email already exists', async () => {
      usersRepository.findOne.mockResolvedValue(mockUser);

      await expect(
        service.register({
          email: mockUser.email,
          password: 'TestPassword@123',
          fullName: mockUser.fullName,
        }),
      ).rejects.toBeInstanceOf(ConflictException);
    });
  });
});
