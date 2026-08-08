import { IsBoolean, IsEnum, IsOptional } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export enum NotificationFrequency {
  IMMEDIATELY = 'IMMEDIATELY',
  DAILY = 'DAILY',
  WEEKLY = 'WEEKLY',
}

export class UpdatePreferencesDto {
  @ApiProperty({
    example: true,
    description: 'Receber notificações por email',
    required: false,
  })
  @IsOptional()
  @IsBoolean()
  notificationsByEmail?: boolean;

  @ApiProperty({
    example: false,
    description: 'Receber notificações por push',
    required: false,
  })
  @IsOptional()
  @IsBoolean()
  notificationsByPush?: boolean;

  @ApiProperty({
    example: true,
    description: 'Receber notificações internas no app',
    required: false,
  })
  @IsOptional()
  @IsBoolean()
  notificationsByApp?: boolean;

  @ApiProperty({
    example: 'IMMEDIATELY',
    description: 'Frequência de notificações: IMMEDIATELY, DAILY, WEEKLY',
    required: false,
  })
  @IsOptional()
  @IsEnum(NotificationFrequency)
  notificationFrequency?: NotificationFrequency;
}
