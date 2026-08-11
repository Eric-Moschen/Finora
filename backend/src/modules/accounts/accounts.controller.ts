import { Body, Controller, Get, Param, Patch, Post, Query, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { User } from '@/database/entities';
import { CurrentUser } from '../auth/decorators/current-user.decorator';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { AccountsService } from './accounts.service';
import { PaymentsService } from './payments.service';
import {
  AccountFiltersDto,
  CreateAccountDto,
  CreatePaymentDto,
  PaymentFiltersDto,
  UpdateAccountDto,
  UpdateAccountStatusDto,
} from './dtos';

@ApiTags('accounts')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('api/accounts')
export class AccountsController {
  constructor(
    private accountsService: AccountsService,
    private paymentsService: PaymentsService,
  ) {}

  @Get()
  @ApiOperation({ summary: 'Listar contas do usuario com filtros e paginacao' })
  async findAll(@CurrentUser() user: User, @Query() filters: AccountFiltersDto) {
    return this.accountsService.findAll(user.id, filters);
  }

  @Post()
  @ApiOperation({ summary: 'Criar nova conta' })
  async create(@CurrentUser() user: User, @Body() dto: CreateAccountDto) {
    return this.accountsService.create(user.id, dto);
  }

  @Get(':id/balance')
  @ApiOperation({ summary: 'Consultar saldo atual da conta' })
  async getBalance(@CurrentUser() user: User, @Param('id') id: string) {
    return this.accountsService.getBalance(user.id, id);
  }

  @Patch(':id/status')
  @ApiOperation({ summary: 'Atualizar status da conta' })
  async updateStatus(
    @CurrentUser() user: User,
    @Param('id') id: string,
    @Body() dto: UpdateAccountStatusDto,
  ) {
    return this.accountsService.updateStatus(user.id, id, dto.status);
  }

  @Post(':id/payments')
  @ApiOperation({ summary: 'Registrar pagamento na conta' })
  async recordPayment(
    @CurrentUser() user: User,
    @Param('id') id: string,
    @Body() dto: CreatePaymentDto,
  ) {
    return this.paymentsService.recordPayment(user.id, id, dto);
  }

  @Get(':id/payments')
  @ApiOperation({ summary: 'Listar pagamentos da conta' })
  async getPayments(
    @CurrentUser() user: User,
    @Param('id') id: string,
    @Query() filters: PaymentFiltersDto,
  ) {
    return this.paymentsService.getPaymentsByAccount(user.id, id, filters);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Obter conta por id' })
  async findOne(@CurrentUser() user: User, @Param('id') id: string) {
    return this.accountsService.findOne(user.id, id);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Atualizar conta' })
  async update(
    @CurrentUser() user: User,
    @Param('id') id: string,
    @Body() dto: UpdateAccountDto,
  ) {
    return this.accountsService.update(user.id, id, dto);
  }
}
