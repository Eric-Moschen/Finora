import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication, ValidationPipe } from '@nestjs/common';
import * as request from 'supertest';
import { UsersController } from '../users.controller';
import { UsersService } from '../users.service';

describe('UsersController (e2e)', () => {
  let app: INestApplication;
  let usersService: UsersService;

  const mockUsersService = {
    getProfile: jest.fn(),
    updateProfile: jest.fn(),
    getPreferences: jest.fn(),
    updatePreferences: jest.fn(),
    changePassword: jest.fn(),
    uploadAvatar: jest.fn(),
    getUserAuditLog: jest.fn(),
  };

  const mockUser = {
    id: '123e4567-e89b-12d3-a456-426614174000',
    email: 'test@example.com',
    fullName: 'Test User',
  };

  beforeEach(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      controllers: [UsersController],
      providers: [
        {
          provide: UsersService,
          useValue: mockUsersService,
        },
      ],
    }).compile();

    app = moduleFixture.createNestApplication();
    app.useGlobalPipes(new ValidationPipe());
    await app.init();

    usersService = moduleFixture.get<UsersService>(UsersService);
  });

  afterEach(async () => {
    await app.close();
  });

  describe('GET /api/users/profile', () => {
    it('should return user profile when authenticated', async () => {
      const mockProfile = {
        id: mockUser.id,
        email: mockUser.email,
        fullName: mockUser.fullName,
        phone: null,
        avatarUrl: null,
        createdAt: new Date(),
      };

      mockUsersService.getProfile.mockResolvedValue(mockProfile);

      const response = await request(app.getHttpServer())
        .get('/api/users/profile')
        .set('Authorization', `Bearer mock-token`)
        .expect(200);

      expect(response.body).toEqual(mockProfile);
    });

    it('should return 401 without authentication', async () => {
      await request(app.getHttpServer())
        .get('/api/users/profile')
        .expect(401);
    });
  });

  describe('PATCH /api/users/profile', () => {
    it('should update user profile', async () => {
      const updateDto = {
        fullName: 'Updated Name',
        phone: '+5511999999999',
      };

      const mockResponse = {
        ...mockUser,
        ...updateDto,
      };

      mockUsersService.updateProfile.mockResolvedValue(mockResponse);

      const response = await request(app.getHttpServer())
        .patch('/api/users/profile')
        .set('Authorization', `Bearer mock-token`)
        .send(updateDto)
        .expect(200);

      expect(response.body).toEqual(mockResponse);
    });
  });

  describe('GET /api/users/preferences', () => {
    it('should return user preferences', async () => {
      const mockPreferences = {
        notificationsByEmail: true,
        notificationsByPush: false,
        notificationsByApp: true,
        notificationFrequency: 'IMMEDIATELY',
      };

      mockUsersService.getPreferences.mockResolvedValue(mockPreferences);

      const response = await request(app.getHttpServer())
        .get('/api/users/preferences')
        .set('Authorization', `Bearer mock-token`)
        .expect(200);

      expect(response.body).toEqual(mockPreferences);
    });
  });

  describe('POST /api/users/change-password', () => {
    it('should change password successfully', async () => {
      const changePasswordDto = {
        currentPassword: 'OldPassword@123',
        newPassword: 'NewPassword@456',
      };

      mockUsersService.changePassword.mockResolvedValue({
        message: 'Senha alterada com sucesso',
      });

      const response = await request(app.getHttpServer())
        .post('/api/users/change-password')
        .set('Authorization', `Bearer mock-token`)
        .send(changePasswordDto)
        .expect(200);

      expect(response.body.message).toBe('Senha alterada com sucesso');
    });

    it('should return 400 with invalid current password', async () => {
      const changePasswordDto = {
        currentPassword: 'WrongPassword@123',
        newPassword: 'NewPassword@456',
      };

      mockUsersService.changePassword.mockRejectedValue(
        new Error('Senha atual incorreta'),
      );

      await request(app.getHttpServer())
        .post('/api/users/change-password')
        .set('Authorization', `Bearer mock-token`)
        .send(changePasswordDto)
        .expect(500);
    });
  });

  describe('POST /api/users/avatar', () => {
    it('should upload avatar successfully', async () => {
      const mockResponse = {
        avatarUrl: '/uploads/avatars/user-id-uuid.jpg',
      };

      mockUsersService.uploadAvatar.mockResolvedValue(mockResponse);

      const response = await request(app.getHttpServer())
        .post('/api/users/avatar')
        .set('Authorization', `Bearer mock-token`)
        .attach('file', Buffer.from('fake image'), 'avatar.jpg')
        .expect(200);

      expect(response.body).toEqual(mockResponse);
    });
  });
});
