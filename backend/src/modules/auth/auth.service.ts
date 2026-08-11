import {
  Injectable,
  BadRequestException,
  UnauthorizedException,
  ConflictException,
  Logger,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, LessThan } from 'typeorm';
import { hash, verify } from 'argon2';
import { randomBytes, createHash } from 'crypto';
import { User, RefreshToken, PasswordResetToken } from '@/database/entities';
import {
  RegisterDto,
  LoginDto,
  RefreshTokenDto,
  ForgotPasswordDto,
  ResetPasswordDto,
} from './dtos';
import { CategoriesService } from '../categories/categories.service';

interface AuthResponse {
  accessToken: string;
  refreshToken: string;
  user: {
    id: string;
    email: string;
    fullName: string;
  };
}

@Injectable()
export class AuthService {
  private readonly logger = new Logger(AuthService.name);
  private readonly MAX_LOGIN_ATTEMPTS = 5;
  private readonly LOCK_TIME_MINUTES = 30;
  private readonly PASSWORD_RESET_EXPIRATION_MINUTES = 60;

  constructor(
    @InjectRepository(User)
    private usersRepository: Repository<User>,
    @InjectRepository(RefreshToken)
    private refreshTokensRepository: Repository<RefreshToken>,
    @InjectRepository(PasswordResetToken)
    private passwordResetTokensRepository: Repository<PasswordResetToken>,
    private jwtService: JwtService,
    private configService: ConfigService,
    private categoriesService: CategoriesService,
  ) {}

  async register(registerDto: RegisterDto): Promise<AuthResponse> {
    const { email, password, fullName } = registerDto;

    // Check if user already exists
    const existingUser = await this.usersRepository.findOne({
      where: { email },
    });

    if (existingUser) {
      throw new ConflictException('Email já registrado');
    }

    // Hash password with Argon2id
    const passwordHash = await hash(password);

    // Create user
    const user = this.usersRepository.create({
      email,
      passwordHash,
      fullName,
      emailVerified: false, // Preparado para verificação de email
    });

    try {
      await this.usersRepository.save(user);
      await this.categoriesService.createDefaultCategory(user.id);
    } catch (error) {
      this.logger.error('Error creating user:', error);
      throw new BadRequestException('Erro ao criar usuário');
    }

    // Generate tokens
    return this.generateAuthResponse(user);
  }

  async login(loginDto: LoginDto): Promise<AuthResponse> {
    const { email, password } = loginDto;

    // Find user by email
    const user = await this.usersRepository.findOne({ where: { email } });

    if (!user) {
      // Protection against user enumeration: genérica message
      throw new UnauthorizedException('Email ou senha inválidos');
    }

    // Check if account is locked (brute force protection)
    if (user.lockedUntil && user.lockedUntil > new Date()) {
      const minutesRemaining = Math.ceil(
        (user.lockedUntil.getTime() - new Date().getTime()) / 1000 / 60,
      );
      throw new UnauthorizedException(
        `Conta bloqueada. Tente novamente em ${minutesRemaining} minutos`,
      );
    }

    // Verify password
    try {
      const isPasswordValid = await verify(user.passwordHash, password);

      if (!isPasswordValid) {
        // Increment login attempts
        user.loginAttempts += 1;

        if (user.loginAttempts >= this.MAX_LOGIN_ATTEMPTS) {
          user.lockedUntil = new Date(
            Date.now() + this.LOCK_TIME_MINUTES * 60 * 1000,
          );
          this.logger.warn(`User ${user.id} account locked due to brute force`);
        }

        await this.usersRepository.save(user);
        throw new UnauthorizedException('Email ou senha inválidos');
      }
    } catch (error) {
      if (error instanceof UnauthorizedException) {
        throw error;
      }
      this.logger.error('Error verifying password:', error);
      throw new UnauthorizedException('Email ou senha inválidos');
    }

    // Reset login attempts on successful login
    user.loginAttempts = 0;
    user.lockedUntil = null;
    user.lastLoginAt = new Date();

    await this.usersRepository.save(user);

    return this.generateAuthResponse(user);
  }

  async refreshAccessToken(
    refreshTokenDto: RefreshTokenDto,
  ): Promise<{ accessToken: string }> {
    const { refreshToken } = refreshTokenDto;

    try {
      // Verify refresh token validity
      const payload = this.jwtService.verify(refreshToken, {
        secret: this.configService.get('JWT_REFRESH_SECRET'),
      });

      // Check if token is revoked in database
      const tokenRecord = await this.refreshTokensRepository.findOne({
        where: {
          tokenHash: this.hashToken(refreshToken),
        },
      });

      if (!tokenRecord || tokenRecord.revoked) {
        throw new UnauthorizedException('Refresh token inválido');
      }

      // Check expiration
      if (tokenRecord.expiresAt < new Date()) {
        throw new UnauthorizedException('Refresh token expirado');
      }

      // Get user
      const user = await this.usersRepository.findOne({
        where: { id: payload.sub },
      });

      if (!user) {
        throw new UnauthorizedException('Usuário não encontrado');
      }

      // Generate new access token
      const accessToken = this.jwtService.sign(
        { sub: user.id, email: user.email },
        {
          secret: this.configService.get('JWT_SECRET'),
          expiresIn: this.configService.get('JWT_EXPIRATION', '3600'),
        },
      );

      return { accessToken };
    } catch (error) {
      if (error instanceof UnauthorizedException) {
        throw error;
      }
      this.logger.error('Error refreshing token:', error);
      throw new UnauthorizedException('Refresh token inválido');
    }
  }

  async logout(userId: string): Promise<void> {
    // Revoke all refresh tokens for user (optional)
    await this.refreshTokensRepository.update(
      { user: { id: userId } },
      { revoked: true, revokedAt: new Date() },
    );
  }

  async forgotPassword(forgotPasswordDto: ForgotPasswordDto): Promise<void> {
    const { email } = forgotPasswordDto;

    const user = await this.usersRepository.findOne({ where: { email } });

    // Return generic message for security (no user enumeration)
    if (!user) {
      this.logger.warn(`Password reset requested for non-existent email: ${email}`);
      return;
    }

    // Generate secure token
    const token = randomBytes(32).toString('hex');
    const tokenHash = this.hashToken(token);

    const expiresAt = new Date(
      Date.now() +
        this.PASSWORD_RESET_EXPIRATION_MINUTES * 60 * 1000,
    );

    const resetToken = this.passwordResetTokensRepository.create({
      user,
      tokenHash,
      expiresAt,
    });

    await this.passwordResetTokensRepository.save(resetToken);

    // TODO: Send email with reset link containing the token
    // For now, just log it (development)
    this.logger.log(
      `Password reset token generated for user ${user.id}. Token: ${token}`,
    );
  }

  async resetPassword(resetPasswordDto: ResetPasswordDto): Promise<void> {
    const { token, newPassword } = resetPasswordDto;

    const tokenHash = this.hashToken(token);

    const resetToken = await this.passwordResetTokensRepository.findOne({
      where: { tokenHash },
      relations: ['user'],
    });

    if (!resetToken) {
      throw new BadRequestException('Token inválido');
    }

    if (resetToken.used) {
      throw new BadRequestException('Token já foi utilizado');
    }

    if (resetToken.expiresAt < new Date()) {
      throw new BadRequestException('Token expirado');
    }

    // Hash new password
    const newPasswordHash = await hash(newPassword);

    // Update user password
    resetToken.user.passwordHash = newPasswordHash;
    await this.usersRepository.save(resetToken.user);

    // Mark token as used
    resetToken.used = true;
    resetToken.usedAt = new Date();
    await this.passwordResetTokensRepository.save(resetToken);

    // Revoke all refresh tokens (force re-login)
    await this.refreshTokensRepository.update(
      { user: { id: resetToken.user.id } },
      { revoked: true, revokedAt: new Date() },
    );

    this.logger.log(`Password reset successful for user ${resetToken.user.id}`);
  }

  async validateUser(userId: string): Promise<User | null> {
    return this.usersRepository.findOne({ where: { id: userId } });
  }

  private async generateAuthResponse(user: User): Promise<AuthResponse> {
    // Generate access token (short-lived)
    const accessToken = this.jwtService.sign(
      { sub: user.id, email: user.email },
      {
        secret: this.configService.get('JWT_SECRET'),
        expiresIn: this.configService.get('JWT_EXPIRATION', '3600'),
      },
    );

    // Generate refresh token (long-lived)
    const refreshTokenSecret = this.configService.get('JWT_REFRESH_SECRET');
    const refreshTokenExpiration = this.configService.get(
      'JWT_REFRESH_EXPIRATION',
      '604800',
    );

    const refreshToken = this.jwtService.sign(
      { sub: user.id },
      {
        secret: refreshTokenSecret,
        expiresIn: refreshTokenExpiration,
      },
    );

    // Store refresh token hash in database
    const tokenRecord = this.refreshTokensRepository.create({
      user,
      tokenHash: this.hashToken(refreshToken),
      expiresAt: new Date(Date.now() + parseInt(refreshTokenExpiration) * 1000),
    });

    await this.refreshTokensRepository.save(tokenRecord);

    return {
      accessToken,
      refreshToken,
      user: {
        id: user.id,
        email: user.email,
        fullName: user.fullName,
      },
    };
  }

  private hashToken(token: string): string {
    return createHash('sha256').update(token).digest('hex');
  }

  // Cleanup expired reset tokens (can be called via cron)
  async cleanupExpiredTokens(): Promise<void> {
    const result = await this.passwordResetTokensRepository.delete({
      expiresAt: LessThan(new Date()),
    });

    this.logger.log(`Cleaned up ${result.affected} expired password reset tokens`);
  }
}
