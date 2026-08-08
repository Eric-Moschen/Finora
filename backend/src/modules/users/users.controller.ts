import {
  Controller,
  Get,
  Patch,
  Post,
  Body,
  Param,
  UseGuards,
  UseInterceptors,
  UploadedFile,
  HttpCode,
  HttpStatus,
  Logger,
  Req,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBearerAuth,
} from '@nestjs/swagger';
import { Request } from 'express';
import { UsersService } from './users.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { OwnershipGuard } from './guards/ownership.guard';
import { CurrentUser } from '../auth/decorators/current-user.decorator';
import { User } from '@/database/entities';
import {
  UpdateProfileDto,
  UpdatePreferencesDto,
  ChangePasswordDto,
} from './dtos';

@ApiTags('users')
@Controller('api/users')
export class UsersController {
  private readonly logger = new Logger(UsersController.name);

  constructor(private usersService: UsersService) {}

  @Get('profile')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Obter perfil do usuário' })
  @ApiResponse({
    status: 200,
    description: 'Perfil do usuário',
    schema: {
      example: {
        id: 'uuid',
        email: 'user@example.com',
        fullName: 'João Silva',
        phone: '+5511999999999',
        birthDate: '1990-05-15',
        avatarUrl: '/uploads/avatars/...',
        createdAt: '2026-08-07T22:00:00Z',
      },
    },
  })
  async getProfile(@CurrentUser() user: User) {
    return this.usersService.getProfile(user.id);
  }

  @Patch('profile')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Atualizar perfil do usuário' })
  @ApiResponse({
    status: 200,
    description: 'Perfil atualizado com sucesso',
  })
  async updateProfile(
    @CurrentUser() user: User,
    @Body() updateProfileDto: UpdateProfileDto,
    @Req() req: Request,
  ) {
    const ipAddress = this.getClientIp(req);
    const userAgent = req.headers['user-agent'];

    this.logger.log(`User ${user.id} updating profile`);
    return this.usersService.updateProfile(
      user.id,
      updateProfileDto,
      ipAddress,
      userAgent,
    );
  }

  @Get('preferences')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Obter preferências do usuário' })
  @ApiResponse({
    status: 200,
    description: 'Preferências do usuário',
    schema: {
      example: {
        notificationsByEmail: true,
        notificationsByPush: false,
        notificationsByApp: true,
        notificationFrequency: 'IMMEDIATELY',
      },
    },
  })
  async getPreferences(@CurrentUser() user: User) {
    return this.usersService.getPreferences(user.id);
  }

  @Patch('preferences')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Atualizar preferências do usuário' })
  @ApiResponse({
    status: 200,
    description: 'Preferências atualizadas',
  })
  async updatePreferences(
    @CurrentUser() user: User,
    @Body() updatePreferencesDto: UpdatePreferencesDto,
    @Req() req: Request,
  ) {
    const ipAddress = this.getClientIp(req);
    const userAgent = req.headers['user-agent'];

    this.logger.log(`User ${user.id} updating preferences`);
    return this.usersService.updatePreferences(
      user.id,
      updatePreferencesDto,
      ipAddress,
      userAgent,
    );
  }

  @Post('change-password')
  @HttpCode(HttpStatus.OK)
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Mudar senha do usuário' })
  @ApiResponse({
    status: 200,
    description: 'Senha alterada com sucesso',
  })
  @ApiResponse({
    status: 400,
    description: 'Senha atual incorreta ou validação falhou',
  })
  async changePassword(
    @CurrentUser() user: User,
    @Body() changePasswordDto: ChangePasswordDto,
    @Req() req: Request,
  ) {
    const ipAddress = this.getClientIp(req);
    const userAgent = req.headers['user-agent'];

    this.logger.log(`User ${user.id} changing password`);
    return this.usersService.changePassword(
      user.id,
      changePasswordDto,
      ipAddress,
      userAgent,
    );
  }

  @Post('avatar')
  @HttpCode(HttpStatus.OK)
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @UseInterceptors(FileInterceptor('file'))
  @ApiOperation({ summary: 'Upload de avatar' })
  @ApiResponse({
    status: 200,
    description: 'Avatar enviado com sucesso',
    schema: {
      example: {
        avatarUrl: '/uploads/avatars/uuid-filename.jpg',
      },
    },
  })
  @ApiResponse({
    status: 400,
    description: 'Arquivo inválido',
  })
  async uploadAvatar(
    @CurrentUser() user: User,
    @UploadedFile() file: Express.Multer.File,
    @Req() req: Request,
  ) {
    const ipAddress = this.getClientIp(req);
    const userAgent = req.headers['user-agent'];

    this.logger.log(`User ${user.id} uploading avatar`);
    return this.usersService.uploadAvatar(user.id, file, ipAddress, userAgent);
  }

  @Get('audit-log')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Obter histórico de auditoria do usuário' })
  @ApiResponse({
    status: 200,
    description: 'Histórico de auditoria',
    schema: {
      example: [
        {
          id: 'uuid',
          action: 'UPDATE_PROFILE',
          resource: 'PROFILE',
          newValues: { fullName: 'João Silva' },
          createdAt: '2026-08-07T22:00:00Z',
        },
      ],
    },
  })
  async getAuditLog(@CurrentUser() user: User) {
    return this.usersService.getUserAuditLog(user.id, 50);
  }

  private getClientIp(req: Request): string {
    return (
      (req.headers['x-forwarded-for'] as string)?.split(',')[0] ||
      req.connection.remoteAddress ||
      'unknown'
    );
  }
}
