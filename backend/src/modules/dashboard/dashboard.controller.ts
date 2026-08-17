import { Controller, Get, Query, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { User } from '@/database/entities';
import { CurrentUser } from '../auth/decorators/current-user.decorator';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { DashboardService } from './dashboard.service';
import {
  ExpensesByCategoryQueryDto,
  MonthlyTrendQueryDto,
  UpcomingAccountsQueryDto,
} from './dtos';

@ApiTags('dashboard')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('api/dashboard')
export class DashboardController {
  constructor(private dashboardService: DashboardService) {}

  @Get('summary')
  @ApiOperation({ summary: 'Resumo consolidado do dashboard financeiro' })
  async getSummary(@CurrentUser() user: User) {
    return this.dashboardService.getSummary(user.id);
  }

  @Get('totals')
  @ApiOperation({ summary: 'KPIs financeiros do mes atual' })
  async getTotals(@CurrentUser() user: User) {
    return this.dashboardService.getTotals(user.id);
  }

  @Get('expenses-by-category')
  @ApiOperation({ summary: 'Top categorias por gasto no mes atual' })
  async getExpensesByCategory(
    @CurrentUser() user: User,
    @Query() query: ExpensesByCategoryQueryDto,
  ) {
    return this.dashboardService.getExpensesByCategory(user.id, query.limit);
  }

  @Get('accounts-by-status')
  @ApiOperation({ summary: 'Contagem de contas por status' })
  async getAccountsByStatus(@CurrentUser() user: User) {
    return this.dashboardService.getAccountsByStatus(user.id);
  }

  @Get('accounts-by-type')
  @ApiOperation({ summary: 'Contagem de contas por tipo' })
  async getAccountsByType(@CurrentUser() user: User) {
    return this.dashboardService.getAccountsByType(user.id);
  }

  @Get('monthly-trend')
  @ApiOperation({ summary: 'Evolucao de gastos dos ultimos meses' })
  async getMonthlyTrend(@CurrentUser() user: User, @Query() query: MonthlyTrendQueryDto) {
    return this.dashboardService.getMonthlyTrend(user.id, query.months);
  }

  @Get('upcoming-accounts')
  @ApiOperation({ summary: 'Pagamentos pendentes dos proximos dias' })
  async getUpcomingAccounts(
    @CurrentUser() user: User,
    @Query() query: UpcomingAccountsQueryDto,
  ) {
    return this.dashboardService.getUpcomingAccounts(user.id, query.days);
  }
}
