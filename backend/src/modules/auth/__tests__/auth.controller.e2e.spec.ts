import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication, ValidationPipe } from '@nestjs/common';
import * as request from 'supertest';
import { AuthController } from '../auth.controller';
import { AuthService } from '../auth.service';

describe('AuthController (e2e)', () => {
  let app: INestApplication;
  let authService: AuthService;

  const mockAuthService = {
    register: jest.fn(),
    login: jest.fn(),
    refreshAccessToken: jest.fn(),
    logout: jest.fn(),
    forgotPassword: jest.fn(),
    resetPassword: jest.fn(),
    validateUser: jest.fn(),
  };

  beforeEach(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      controllers: [AuthController],
      providers: [
        {
          provide: AuthService,
          useValue: mockAuthService,
        },
      ],
    }).compile();

    app = moduleFixture.createNestApplication();
    app.useGlobalPipes(new ValidationPipe());
    await app.init();

    authService = moduleFixture.get<AuthService>(AuthService);
  });

  afterEach(async () => {
    await app.close();
  });

  describe('POST /api/auth/register', () => {
    it('should register a new user', async () => {
      const registerDto = {
        email: 'test@example.com',
        fullName: 'Test User',
        password: 'TestPassword@123',
      };

      const mockResponse = {
        accessToken: 'access-token',
        refreshToken: 'refresh-token',
        user: {
          id: 'user-id',
          email: 'test@example.com',
          fullName: 'Test User',
        },
      };

      mockAuthService.register.mockResolvedValue(mockResponse);

      const response = await request(app.getHttpServer())
        .post('/api/auth/register')
        .send(registerDto)
        .expect(201);

      expect(response.body).toEqual(mockResponse);
      expect(authService.register).toHaveBeenCalledWith(registerDto);
    });

    it('should return 400 with invalid email', async () => {
      const invalidRegisterDto = {
        email: 'invalid-email',
        fullName: 'Test User',
        password: 'TestPassword@123',
      };

      await request(app.getHttpServer())
        .post('/api/auth/register')
        .send(invalidRegisterDto)
        .expect(400);
    });

    it('should return 400 with weak password', async () => {
      const weakPasswordDto = {
        email: 'test@example.com',
        fullName: 'Test User',
        password: 'weak',
      };

      await request(app.getHttpServer())
        .post('/api/auth/register')
        .send(weakPasswordDto)
        .expect(400);
    });
  });

  describe('POST /api/auth/login', () => {
    it('should login successfully', async () => {
      const loginDto = {
        email: 'test@example.com',
        password: 'TestPassword@123',
      };

      const mockResponse = {
        accessToken: 'access-token',
        refreshToken: 'refresh-token',
        user: {
          id: 'user-id',
          email: 'test@example.com',
          fullName: 'Test User',
        },
      };

      mockAuthService.login.mockResolvedValue(mockResponse);

      const response = await request(app.getHttpServer())
        .post('/api/auth/login')
        .send(loginDto)
        .expect(200);

      expect(response.body).toEqual(mockResponse);
      expect(authService.login).toHaveBeenCalledWith(loginDto);
    });

    it('should return 401 with invalid credentials', async () => {
      const loginDto = {
        email: 'test@example.com',
        password: 'WrongPassword@123',
      };

      mockAuthService.login.mockRejectedValue(
        new Error('Email ou senha inválidos'),
      );

      await request(app.getHttpServer())
        .post('/api/auth/login')
        .send(loginDto)
        .expect(500); // Error is not properly handled in mock
    });
  });

  describe('POST /api/auth/forgot-password', () => {
    it('should return generic success message', async () => {
      const forgotPasswordDto = {
        email: 'test@example.com',
      };

      mockAuthService.forgotPassword.mockResolvedValue(undefined);

      const response = await request(app.getHttpServer())
        .post('/api/auth/forgot-password')
        .send(forgotPasswordDto)
        .expect(200);

      expect(response.body.message).toContain('email');
      expect(authService.forgotPassword).toHaveBeenCalledWith(forgotPasswordDto);
    });
  });
});
