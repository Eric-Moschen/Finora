import { IsEnum } from 'class-validator';
import { AccountStatus } from '@/database/entities';

export class UpdateAccountStatusDto {
  @IsEnum(AccountStatus)
  status: AccountStatus;
}
