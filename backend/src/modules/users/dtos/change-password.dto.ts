import { IsString, IsNotEmpty, MinLength, Matches } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class ChangePasswordDto {
  @ApiProperty({
    example: 'SenhaAtual@123',
    description: 'Senha atual do usuário',
  })
  @IsString()
  @IsNotEmpty()
  currentPassword: string;

  @ApiProperty({
    example: 'NovaSenha@456',
    description: 'Nova senha (mínimo 8 caracteres, maiúscula, número, especial)',
  })
  @IsString()
  @IsNotEmpty()
  @MinLength(8, { message: 'Senha deve ter no mínimo 8 caracteres' })
  @Matches(/^(?=.*[A-Z])(?=.*[0-9])(?=.*[!@#$%^&*])/, {
    message:
      'Senha deve conter pelo menos uma maiúscula, um número e um caractere especial (!@#$%^&*)',
  })
  newPassword: string;
}
