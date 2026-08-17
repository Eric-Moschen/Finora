import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import {
  Account,
  AccountStatus,
  AccountType,
  Payment,
  PaymentStatus,
} from '@/database/entities';

export type DashboardTotals = {
  monthlyExpenses: number;
  availableBalance: number;
  pendingPayments: number;
  overduePayments: number;
};

export type CategoryExpense = {
  categoryId: string | null;
  categoryName: string;
  color: string | null;
  total: number;
};

export type AccountStatusCount = {
  status: AccountStatus;
  count: number;
};

export type AccountTypeCount = {
  type: AccountType;
  count: number;
};

export type MonthlyTrendItem = {
  month: string;
  total: number;
};

export type UpcomingAccount = {
  paymentId: string;
  accountId: string;
  accountName: string;
  categoryName: string | null;
  date: string;
  amount: number;
  status: PaymentStatus;
};

export type DashboardSummary = {
  totals: DashboardTotals;
  expensesByCategory: CategoryExpense[];
  accountsByStatus: AccountStatusCount[];
  accountsByType: AccountTypeCount[];
  monthlyTrend: MonthlyTrendItem[];
  upcomingAccounts: UpcomingAccount[];
};

@Injectable()
export class DashboardService {
  constructor(
    @InjectRepository(Account)
    private accountsRepository: Repository<Account>,
    @InjectRepository(Payment)
    private paymentsRepository: Repository<Payment>,
  ) {}

  async getSummary(userId: string): Promise<DashboardSummary> {
    const [
      totals,
      expensesByCategory,
      accountsByStatus,
      accountsByType,
      monthlyTrend,
      upcomingAccounts,
    ] =
      await Promise.all([
        this.getTotals(userId),
        this.getExpensesByCategory(userId, 5),
        this.getAccountsByStatus(userId),
        this.getAccountsByType(userId),
        this.getMonthlyTrend(userId, 6),
        this.getUpcomingAccounts(userId, 30),
      ]);

    return {
      totals,
      expensesByCategory,
      accountsByStatus,
      accountsByType,
      monthlyTrend,
      upcomingAccounts,
    };
  }

  async getTotals(userId: string): Promise<DashboardTotals> {
    const { start, end } = this.getCurrentMonthRange();

    const [monthlyExpenses, availableBalance, pendingPayments, overduePayments] =
      await Promise.all([
        this.sumPayments(userId, start, end, PaymentStatus.PAID),
        this.sumActiveAccountBalances(userId),
        this.countPayments(userId, PaymentStatus.PENDING),
        this.countPayments(userId, PaymentStatus.OVERDUE),
      ]);

    return {
      monthlyExpenses,
      availableBalance,
      pendingPayments,
      overduePayments,
    };
  }

  async getExpensesByCategory(userId: string, limit = 5): Promise<CategoryExpense[]> {
    const { start, end } = this.getCurrentMonthRange();
    const rows = await this.paymentsRepository
      .createQueryBuilder('payment')
      .innerJoin('payment.account', 'account')
      .leftJoin('account.category', 'category')
      .select('category.id', 'categoryId')
      .addSelect('COALESCE(category.name, :uncategorized)', 'categoryName')
      .addSelect('category.color', 'color')
      .addSelect('COALESCE(SUM(payment.amount), 0)', 'total')
      .where('account.user_id = :userId', { userId })
      .andWhere('payment.status = :status', { status: PaymentStatus.PAID })
      .andWhere('payment.date BETWEEN :start AND :end', { start, end })
      .groupBy('category.id')
      .addGroupBy('category.name')
      .addGroupBy('category.color')
      .orderBy('total', 'DESC')
      .limit(limit)
      .setParameter('uncategorized', 'Sem categoria')
      .getRawMany<{
        categoryId: string | null;
        categoryName: string | null;
        color: string | null;
        total: string | number | null;
      }>();

    return rows.map((row) => ({
      categoryId: row.categoryId,
      categoryName: row.categoryName ?? 'Sem categoria',
      color: row.color,
      total: this.toMoney(row.total),
    }));
  }

  async getAccountsByStatus(userId: string): Promise<AccountStatusCount[]> {
    const rows = await this.accountsRepository
      .createQueryBuilder('account')
      .select('account.status', 'status')
      .addSelect('COUNT(account.id)', 'count')
      .where('account.user_id = :userId', { userId })
      .groupBy('account.status')
      .getRawMany<{ status: AccountStatus; count: string | number }>();

    const counts = new Map(rows.map((row) => [row.status, Number(row.count)]));

    return Object.values(AccountStatus).map((status) => ({
      status,
      count: counts.get(status) ?? 0,
    }));
  }

  async getAccountsByType(userId: string): Promise<AccountTypeCount[]> {
    const rows = await this.accountsRepository
      .createQueryBuilder('account')
      .select('account.type', 'type')
      .addSelect('COUNT(account.id)', 'count')
      .where('account.user_id = :userId', { userId })
      .groupBy('account.type')
      .getRawMany<{ type: AccountType; count: string | number }>();

    const counts = new Map(rows.map((row) => [row.type, Number(row.count)]));

    return Object.values(AccountType).map((type) => ({
      type,
      count: counts.get(type) ?? 0,
    }));
  }

  async getMonthlyTrend(userId: string, months = 6): Promise<MonthlyTrendItem[]> {
    const ranges = this.getPastMonthRanges(months);
    const rows = await this.paymentsRepository
      .createQueryBuilder('payment')
      .innerJoin('payment.account', 'account')
      .select("TO_CHAR(payment.date, 'YYYY-MM')", 'month')
      .addSelect('COALESCE(SUM(payment.amount), 0)', 'total')
      .where('account.user_id = :userId', { userId })
      .andWhere('payment.status = :status', { status: PaymentStatus.PAID })
      .andWhere('payment.date BETWEEN :start AND :end', {
        start: ranges[0].start,
        end: ranges[ranges.length - 1].end,
      })
      .groupBy("TO_CHAR(payment.date, 'YYYY-MM')")
      .orderBy('month', 'ASC')
      .getRawMany<{ month: string; total: string | number | null }>();

    const totals = new Map(rows.map((row) => [row.month, this.toMoney(row.total)]));

    return ranges.map((range) => ({
      month: range.month,
      total: totals.get(range.month) ?? 0,
    }));
  }

  async getUpcomingAccounts(userId: string, days = 30): Promise<UpcomingAccount[]> {
    const start = this.formatDate(new Date());
    const endDate = new Date();
    endDate.setDate(endDate.getDate() + days);
    const end = this.formatDate(endDate);

    const rows = await this.paymentsRepository
      .createQueryBuilder('payment')
      .innerJoin('payment.account', 'account')
      .leftJoin('account.category', 'category')
      .select('payment.id', 'paymentId')
      .addSelect('payment.account_id', 'accountId')
      .addSelect('account.name', 'accountName')
      .addSelect('category.name', 'categoryName')
      .addSelect('payment.date', 'date')
      .addSelect('payment.amount', 'amount')
      .addSelect('payment.status', 'status')
      .where('account.user_id = :userId', { userId })
      .andWhere('payment.status = :status', { status: PaymentStatus.PENDING })
      .andWhere('payment.date BETWEEN :start AND :end', { start, end })
      .orderBy('payment.date', 'ASC')
      .addOrderBy('payment.created_at', 'ASC')
      .getRawMany<{
        paymentId: string;
        accountId: string;
        accountName: string;
        categoryName: string | null;
        date: string;
        amount: string | number;
        status: PaymentStatus;
      }>();

    return rows.map((row) => ({
      paymentId: row.paymentId,
      accountId: row.accountId,
      accountName: row.accountName,
      categoryName: row.categoryName,
      date: row.date,
      amount: this.toMoney(row.amount),
      status: row.status,
    }));
  }

  private async sumPayments(
    userId: string,
    start: string,
    end: string,
    status: PaymentStatus,
  ): Promise<number> {
    const row = await this.paymentsRepository
      .createQueryBuilder('payment')
      .innerJoin('payment.account', 'account')
      .select('COALESCE(SUM(payment.amount), 0)', 'total')
      .where('account.user_id = :userId', { userId })
      .andWhere('payment.status = :status', { status })
      .andWhere('payment.date BETWEEN :start AND :end', { start, end })
      .getRawOne<{ total: string | number | null }>();

    return this.toMoney(row?.total);
  }

  private async sumActiveAccountBalances(userId: string): Promise<number> {
    const row = await this.accountsRepository
      .createQueryBuilder('account')
      .select('COALESCE(SUM(account.currentBalance), 0)', 'total')
      .where('account.user_id = :userId', { userId })
      .andWhere('account.status = :status', { status: AccountStatus.ACTIVE })
      .getRawOne<{ total: string | number | null }>();

    return this.toMoney(row?.total);
  }

  private async countPayments(userId: string, status: PaymentStatus): Promise<number> {
    return this.paymentsRepository
      .createQueryBuilder('payment')
      .innerJoin('payment.account', 'account')
      .where('account.user_id = :userId', { userId })
      .andWhere('payment.status = :status', { status })
      .getCount();
  }

  private getCurrentMonthRange(): { start: string; end: string } {
    const now = new Date();
    const start = new Date(now.getFullYear(), now.getMonth(), 1);
    const end = new Date(now.getFullYear(), now.getMonth() + 1, 0);

    return {
      start: this.formatDate(start),
      end: this.formatDate(end),
    };
  }

  private getPastMonthRanges(months: number): Array<{ month: string; start: string; end: string }> {
    const now = new Date();

    return Array.from({ length: months }, (_, index) => {
      const date = new Date(now.getFullYear(), now.getMonth() - (months - 1 - index), 1);
      const end = new Date(date.getFullYear(), date.getMonth() + 1, 0);

      return {
        month: this.formatMonth(date),
        start: this.formatDate(date),
        end: this.formatDate(end),
      };
    });
  }

  private formatMonth(date: Date): string {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    return `${year}-${month}`;
  }

  private formatDate(date: Date): string {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  }

  private toMoney(value: string | number | null | undefined): number {
    return Math.round(Number(value ?? 0) * 100) / 100;
  }
}
