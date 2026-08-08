import {
  IsOptional,
  IsString,
  MinLength,
  Matches,
  IsDateString,
} from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class UpdateProfileDto {
  @ApiProperty({
    example: 'João Pedro Silva',
    description: 'Nome completo',
    required: false,
  })
  @IsOptional()
  @IsString()
  @MinLength(3, { message: 'Nome deve ter no mínimo 3 caracteres' })
  fullName?: string;

  @ApiProperty({
    example: '+5511999999999',
    description: 'Número de telefone',
    required: false,
  })
  @IsOptional()
  @IsString()
  @Matches(/^\+?[\d\s()-]{10,}$/, {
    message: 'Telefone inválido',
  })
  phone?: string;

  @ApiProperty({
    example: '1990-05-15',
    description: 'Data de nascimento (YYYY-MM-DD)',
    required: false,
  })
  @IsOptional()
  @IsDateString()
  birthDate?: string;
}
