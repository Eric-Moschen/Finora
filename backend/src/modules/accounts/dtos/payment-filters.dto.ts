import { IsDateString, IsEnum, IsOptional } from 'class-validator';
import { PaymentStatus } from '@/database/entities';

export class PaymentFiltersDto {
  @IsOptional()
  @IsDateString()
  startDate?: string;

  @IsOptional()
  @IsDateString()
  endDate?: string;

  @IsOptional()
  @IsEnum(PaymentStatus)
  status?: PaymentStatus;
}
