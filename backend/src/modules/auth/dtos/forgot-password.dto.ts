import { IsEmail, IsNotEmpty } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class ForgotPasswordDto {
  @ApiProperty({
    example: 'user@example.com',
    description: 'Email do usuário para recuperação de senha',
  })
  @IsEmail({}, { message: 'Email inválido' })
  @IsNotEmpty()
  email: string;
}
