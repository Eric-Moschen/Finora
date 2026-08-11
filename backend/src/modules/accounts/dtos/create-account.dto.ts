import { Type } from 'class-transformer';
import {
  IsEnum,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsString,
  IsUUID,
  Matches,
  MaxLength,
  Min,
  MinLength,
} from 'class-validator';
import { AccountType } from '@/database/entities';

export class CreateAccountDto {
  @IsEnum(AccountType)
  type: AccountType;

  @IsUUID('4')
  categoryId: string;

  @IsNotEmpty()
  @IsString()
  @MinLength(3)
  @MaxLength(120)
  name: string;

  @IsOptional()
  @IsString()
  @MaxLength(1000)
  description?: string;

  @Type(() => Number)
  @IsNumber({ maxDecimalPlaces: 2 })
  @Min(0)
  initialValue: number;

  @IsOptional()
  @Matches(/^#([0-9A-Fa-f]{6})$/)
  color?: string;
}
