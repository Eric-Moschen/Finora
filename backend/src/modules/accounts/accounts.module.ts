import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Account, Category, Payment } from '@/database/entities';
import { CategoriesModule } from '../categories/categories.module';
import { AccountsController } from './accounts.controller';
import { AccountsService } from './accounts.service';
import { PaymentsController } from './payments.controller';
import { PaymentsService } from './payments.service';

@Module({
  imports: [TypeOrmModule.forFeature([Account, Category, Payment]), CategoriesModule],
  controllers: [AccountsController, PaymentsController],
  providers: [AccountsService, PaymentsService],
  exports: [AccountsService, PaymentsService],
})
export class AccountsModule {}
