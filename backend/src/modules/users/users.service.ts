import {
  Injectable,
  BadRequestException,
  NotFoundException,
  Logger,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { hash, verify } from 'argon2';
import * as path from 'path';
import * as fs from 'fs';
import { v4 as uuidv4 } from 'uuid';
import { User, AuditLog, AuditAction, AuditResource, RefreshToken } from '@/database/entities';
import {
  UpdateProfileDto,
  UpdatePreferencesDto,
  ChangePasswordDto,
} from './dtos';

interface UserResponse {
  id: string;
  email: string;
  fullName: string;
  phone: string | null;
  birthDate: Date | null;
  avatarUrl: string | null;
  createdAt: Date;
}

interface PreferencesResponse {
  notificationsByEmail: boolean;
  notificationsByPush: boolean;
  notificationsByApp: boolean;
  notificationFrequency: string;
}

@Injectable()
export class UsersService {
  private readonly logger = new Logger(UsersService.name);
  private readonly uploadDir = path.join(process.cwd(), 'uploads', 'avatars');
  private readonly maxAvatarSize = 5 * 1024 * 1024; // 5MB
  private readonly allowedMimeTypes = ['image/jpeg', 'image/png', 'image/webp'];

  constructor(
    @InjectRepository(User)
    private usersRepository: Repository<User>,
    @InjectRepository(AuditLog)
    private auditLogsRepository: Repository<AuditLog>,
    @InjectRepository(RefreshToken)
    private refreshTokensRepository: Repository<RefreshToken>,
  ) {
    // Criar diretório de uploads se não existir
    if (!fs.existsSync(this.uploadDir)) {
      fs.mkdirSync(this.uploadDir, { recursive: true });
    }
  }

  async getProfile(userId: string): Promise<UserResponse> {
    const user = await this.usersRepository.findOne({
      where: { id: userId },
    });

    if (!user) {
      throw new NotFoundException('Usuário não encontrado');
    }

    return this.formatUserResponse(user);
  }

  async updateProfile(
    userId: string,
    updateProfileDto: UpdateProfileDto,
    ipAddress?: string,
    userAgent?: string,
  ): Promise<UserResponse> {
    const user = await this.usersRepository.findOne({
      where: { id: userId },
    });

    if (!user) {
      throw new NotFoundException('Usuário não encontrado');
    }

    const oldValues = {
      fullName: user.fullName,
      phone: user.phone,
      birthDate: user.birthDate,
    };

    // Atualizar apenas campos permitidos
    if (updateProfileDto.fullName) {
      user.fullName = updateProfileDto.fullName;
    }

    if (updateProfileDto.phone) {
      user.phone = updateProfileDto.phone;
    }

    if (updateProfileDto.birthDate) {
      user.birthDate = new Date(updateProfileDto.birthDate);
    }

    try {
      await this.usersRepository.save(user);

      // Registrar em auditoria
      await this.logAudit({
        userId,
        action: AuditAction.UPDATE_PROFILE,
        resource: AuditResource.PROFILE,
        oldValues,
        newValues: {
          fullName: user.fullName,
          phone: user.phone,
          birthDate: user.birthDate,
        },
        ipAddress,
        userAgent,
      });

      this.logger.log(`User ${userId} updated profile`);
    } catch (error) {
      this.logger.error('Error updating profile:', error);
      throw new BadRequestException('Erro ao atualizar perfil');
    }

    return this.formatUserResponse(user);
  }

  async getPreferences(userId: string): Promise<PreferencesResponse> {
    const user = await this.usersRepository.findOne({
      where: { id: userId },
    });

    if (!user) {
      throw new NotFoundException('Usuário não encontrado');
    }

    const prefs = user.notificationPreferences || {};

    return {
      notificationsByEmail: prefs.notificationsByEmail ?? true,
      notificationsByPush: prefs.notificationsByPush ?? false,
      notificationsByApp: prefs.notificationsByApp ?? true,
      notificationFrequency: prefs.notificationFrequency ?? 'IMMEDIATELY',
    };
  }

  async updatePreferences(
    userId: string,
    updatePreferencesDto: UpdatePreferencesDto,
    ipAddress?: string,
    userAgent?: string,
  ): Promise<PreferencesResponse> {
    const user = await this.usersRepository.findOne({
      where: { id: userId },
    });

    if (!user) {
      throw new NotFoundException('Usuário não encontrado');
    }

    const oldPreferences = { ...user.notificationPreferences };

    // Atualizar preferências
    user.notificationPreferences = {
      ...user.notificationPreferences,
      notificationsByEmail:
        updatePreferencesDto.notificationsByEmail ??
        user.notificationPreferences?.notificationsByEmail ??
        true,
      notificationsByPush:
        updatePreferencesDto.notificationsByPush ??
        user.notificationPreferences?.notificationsByPush ??
        false,
      notificationsByApp:
        updatePreferencesDto.notificationsByApp ??
        user.notificationPreferences?.notificationsByApp ??
        true,
      notificationFrequency:
        updatePreferencesDto.notificationFrequency ??
        user.notificationPreferences?.notificationFrequency ??
        'IMMEDIATELY',
    };

    try {
      await this.usersRepository.save(user);

      // Registrar em auditoria
      await this.logAudit({
        userId,
        action: AuditAction.UPDATE_PREFERENCES,
        resource: AuditResource.PREFERENCES,
        oldValues: oldPreferences,
        newValues: user.notificationPreferences,
        ipAddress,
        userAgent,
      });

      this.logger.log(`User ${userId} updated preferences`);
    } catch (error) {
      this.logger.error('Error updating preferences:', error);
      throw new BadRequestException('Erro ao atualizar preferências');
    }

    return this.formatPreferencesResponse(user.notificationPreferences);
  }

  async changePassword(
    userId: string,
    changePasswordDto: ChangePasswordDto,
    ipAddress?: string,
    userAgent?: string,
  ): Promise<{ message: string }> {
    const user = await this.usersRepository.findOne({
      where: { id: userId },
    });

    if (!user) {
      throw new NotFoundException('Usuário não encontrado');
    }

    // Verificar senha atual
    try {
      const isCurrentPasswordValid = await verify(
        user.passwordHash,
        changePasswordDto.currentPassword,
      );

      if (!isCurrentPasswordValid) {
        throw new BadRequestException('Senha atual incorreta');
      }
    } catch (error) {
      if (error instanceof BadRequestException) {
        throw error;
      }
      throw new BadRequestException('Erro ao verificar senha');
    }

    // Hash nova senha
    const newPasswordHash = await hash(changePasswordDto.newPassword);
    user.passwordHash = newPasswordHash;

    try {
      await this.usersRepository.save(user);

      // Revogar todos os refresh tokens (força novo login em todos os dispositivos)
      await this.refreshTokensRepository.update(
        { user: { id: userId } },
        { revoked: true, revokedAt: new Date() },
      );

      // Registrar em auditoria
      await this.logAudit({
        userId,
        action: AuditAction.CHANGE_PASSWORD,
        resource: AuditResource.PASSWORD,
        oldValues: { password: '***' },
        newValues: { password: '***' },
        ipAddress,
        userAgent,
      });

      this.logger.log(`User ${userId} changed password`);
      return { message: 'Senha alterada com sucesso' };
    } catch (error) {
      this.logger.error('Error changing password:', error);
      throw new BadRequestException('Erro ao alterar senha');
    }
  }

  async uploadAvatar(
    userId: string,
    file: Express.Multer.File,
    ipAddress?: string,
    userAgent?: string,
  ): Promise<{ avatarUrl: string }> {
    const user = await this.usersRepository.findOne({
      where: { id: userId },
    });

    if (!user) {
      throw new NotFoundException('Usuário não encontrado');
    }

    // Validar arquivo
    if (!file) {
      throw new BadRequestException('Nenhum arquivo foi enviado');
    }

    if (file.size > this.maxAvatarSize) {
      throw new BadRequestException(
        `Arquivo muito grande. Máximo: ${this.maxAvatarSize / 1024 / 1024}MB`,
      );
    }

    if (!this.allowedMimeTypes.includes(file.mimetype)) {
      throw new BadRequestException(
        `Tipo de arquivo não permitido. Tipos aceitos: ${this.allowedMimeTypes.join(', ')}`,
      );
    }

    try {
      // Gerar nome de arquivo único
      const fileExtension = path.extname(file.originalname);
      const fileName = `${userId}-${uuidv4()}${fileExtension}`;
      const filePath = path.join(this.uploadDir, fileName);

      // Salvar arquivo
      fs.writeFileSync(filePath, file.buffer);

      // Deletar avatar antigo se existir
      if (user.avatarUrl) {
        const oldFilePath = path.join(this.uploadDir, path.basename(user.avatarUrl));
        if (fs.existsSync(oldFilePath)) {
          fs.unlinkSync(oldFilePath);
        }
      }

      // Atualizar usuário
      const avatarUrl = `/uploads/avatars/${fileName}`;
      user.avatarUrl = avatarUrl;
      await this.usersRepository.save(user);

      // Registrar em auditoria
      await this.logAudit({
        userId,
        action: AuditAction.UPLOAD_AVATAR,
        resource: AuditResource.AVATAR,
        newValues: { avatarUrl },
        ipAddress,
        userAgent,
      });

      this.logger.log(`User ${userId} uploaded avatar`);
      return { avatarUrl };
    } catch (error) {
      this.logger.error('Error uploading avatar:', error);
      throw new BadRequestException('Erro ao fazer upload do avatar');
    }
  }

  async getUserAuditLog(userId: string, limit: number = 50): Promise<AuditLog[]> {
    return this.auditLogsRepository.find({
      where: { user: { id: userId } },
      order: { createdAt: 'DESC' },
      take: limit,
    });
  }

  private async logAudit(data: {
    userId: string;
    action: AuditAction;
    resource: AuditResource;
    resourceId?: string;
    oldValues?: Record<string, any>;
    newValues?: Record<string, any>;
    ipAddress?: string;
    userAgent?: string;
  }): Promise<void> {
    try {
      const auditLog = this.auditLogsRepository.create({
        user: { id: data.userId } as any,
        action: data.action,
        resource: data.resource,
        resourceId: data.resourceId,
        oldValues: data.oldValues,
        newValues: data.newValues,
        ipAddress: data.ipAddress,
        userAgent: data.userAgent,
      });

      await this.auditLogsRepository.save(auditLog);
    } catch (error) {
      this.logger.error('Error logging audit:', error);
      // Não falhar a requisição por erro de auditoria
    }
  }

  private formatUserResponse(user: User): UserResponse {
    return {
      id: user.id,
      email: user.email,
      fullName: user.fullName,
      phone: user.phone,
      birthDate: user.birthDate,
      avatarUrl: user.avatarUrl,
      createdAt: user.createdAt,
    };
  }

  private formatPreferencesResponse(prefs: Record<string, any>): PreferencesResponse {
    return {
      notificationsByEmail: prefs?.notificationsByEmail ?? true,
      notificationsByPush: prefs?.notificationsByPush ?? false,
      notificationsByApp: prefs?.notificationsByApp ?? true,
      notificationFrequency: prefs?.notificationFrequency ?? 'IMMEDIATELY',
    };
  }
}
