import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Account, AccountStatus, AccountType, Payment, PaymentStatus } from '@/database/entities';
import { DashboardService } from '../dashboard.service';

type QueryBuilder = {
  innerJoin: jest.Mock;
  leftJoin: jest.Mock;
  select: jest.Mock;
  addSelect: jest.Mock;
  where: jest.Mock;
  andWhere: jest.Mock;
  groupBy: jest.Mock;
  addGroupBy: jest.Mock;
  orderBy: jest.Mock;
  addOrderBy: jest.Mock;
  limit: jest.Mock;
  setParameter: jest.Mock;
  getRawMany: jest.Mock;
  getRawOne: jest.Mock;
  getCount: jest.Mock;
};

type MockRepository = {
  createQueryBuilder: jest.Mock;
  find?: jest.Mock;
};

function createQueryBuilder(): QueryBuilder {
  const qb: QueryBuilder = {
    innerJoin: jest.fn(() => qb),
    leftJoin: jest.fn(() => qb),
    select: jest.fn(() => qb),
    addSelect: jest.fn(() => qb),
    where: jest.fn(() => qb),
    andWhere: jest.fn(() => qb),
    groupBy: jest.fn(() => qb),
    addGroupBy: jest.fn(() => qb),
    orderBy: jest.fn(() => qb),
    addOrderBy: jest.fn(() => qb),
    limit: jest.fn(() => qb),
    setParameter: jest.fn(() => qb),
    getRawMany: jest.fn(),
    getRawOne: jest.fn(),
    getCount: jest.fn(),
  };

  return qb;
}

describe('DashboardService', () => {
  let service: DashboardService;
  let accountsRepository: MockRepository;
  let paymentsRepository: MockRepository;
  const userId = '123e4567-e89b-42d3-a456-426614174000';

  beforeEach(async () => {
    accountsRepository = {
      createQueryBuilder: jest.fn(),
    };
    paymentsRepository = {
      createQueryBuilder: jest.fn(),
      find: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        DashboardService,
        {
          provide: getRepositoryToken(Account),
          useValue: accountsRepository,
        },
        {
          provide: getRepositoryToken(Payment),
          useValue: paymentsRepository,
        },
      ],
    }).compile();

    service = module.get<DashboardService>(DashboardService);
  });

  it('returns totals scoped to the current user', async () => {
    const monthlyExpensesQb = createQueryBuilder();
    monthlyExpensesQb.getRawOne.mockResolvedValue({ total: '125.30' });
    const balanceQb = createQueryBuilder();
    balanceQb.getRawOne.mockResolvedValue({ total: '800.00' });
    const pendingQb = createQueryBuilder();
    pendingQb.getCount.mockResolvedValue(2);
    const overdueQb = createQueryBuilder();
    overdueQb.getCount.mockResolvedValue(1);

    paymentsRepository.createQueryBuilder
      .mockReturnValueOnce(monthlyExpensesQb)
      .mockReturnValueOnce(pendingQb)
      .mockReturnValueOnce(overdueQb);
    accountsRepository.createQueryBuilder.mockReturnValueOnce(balanceQb);

    await expect(service.getTotals(userId)).resolves.toEqual({
      monthlyExpenses: 125.3,
      availableBalance: 800,
      pendingPayments: 2,
      overduePayments: 1,
    });

    expect(monthlyExpensesQb.where).toHaveBeenCalledWith('account.user_id = :userId', {
      userId,
    });
    expect(balanceQb.andWhere).toHaveBeenCalledWith('account.status = :status', {
      status: AccountStatus.ACTIVE,
    });
  });

  it('fills missing account statuses with zero', async () => {
    const qb = createQueryBuilder();
    qb.getRawMany.mockResolvedValue([{ status: AccountStatus.ACTIVE, count: '3' }]);
    accountsRepository.createQueryBuilder.mockReturnValue(qb);

    await expect(service.getAccountsByStatus(userId)).resolves.toEqual([
      { status: AccountStatus.ACTIVE, count: 3 },
      { status: AccountStatus.PAUSED, count: 0 },
      { status: AccountStatus.CLOSED, count: 0 },
    ]);
  });

  it('fills missing account types with zero', async () => {
    const qb = createQueryBuilder();
    qb.getRawMany.mockResolvedValue([{ type: AccountType.FIXED, count: '4' }]);
    accountsRepository.createQueryBuilder.mockReturnValue(qb);

    await expect(service.getAccountsByType(userId)).resolves.toEqual([
      { type: AccountType.FIXED, count: 4 },
      { type: AccountType.VARIABLE, count: 0 },
      { type: AccountType.INSTALLMENT, count: 0 },
    ]);
  });

  it('filters upcoming pending payments by user and date range', async () => {
    jest.useFakeTimers().setSystemTime(new Date('2026-08-14T12:00:00.000Z'));

    const qb = createQueryBuilder();
    qb.getRawMany.mockResolvedValue([
      {
        paymentId: 'payment-1',
        accountId: 'account-1',
        accountName: 'Internet',
        categoryName: 'Casa',
        date: '2026-08-20',
        amount: '50.00',
        status: PaymentStatus.PENDING,
      },
    ]);
    paymentsRepository.createQueryBuilder.mockReturnValue(qb);

    await expect(service.getUpcomingAccounts(userId, 30)).resolves.toEqual([
      {
        paymentId: 'payment-1',
        accountId: 'account-1',
        accountName: 'Internet',
        categoryName: 'Casa',
        date: '2026-08-20',
        amount: 50,
        status: PaymentStatus.PENDING,
      },
    ]);

    expect(qb.where).toHaveBeenCalledWith('account.user_id = :userId', { userId });
    expect(qb.andWhere).toHaveBeenCalledWith('payment.date BETWEEN :start AND :end', {
      start: '2026-08-14',
      end: '2026-09-13',
    });

    jest.useRealTimers();
  });
});
