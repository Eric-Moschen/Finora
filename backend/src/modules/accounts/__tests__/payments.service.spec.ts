import { BadRequestException } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import {
  Account,
  AccountStatus,
  AccountType,
  Payment,
  PaymentMethod,
  PaymentStatus,
} from '@/database/entities';
import { PaymentsService } from '../payments.service';

type AccountRepository = {
  findOne: jest.Mock;
  save: jest.Mock;
};

type PaymentRepository = {
  create: jest.Mock;
  delete: jest.Mock;
  find: jest.Mock;
  findOne: jest.Mock;
  save: jest.Mock;
};

describe('PaymentsService', () => {
  let service: PaymentsService;
  let accountsRepository: AccountRepository;
  let paymentsRepository: PaymentRepository;

  const userId = '123e4567-e89b-42d3-a456-426614174000';
  const accountId = '323e4567-e89b-42d3-a456-426614174000';
  const paymentId = '423e4567-e89b-42d3-a456-426614174000';

  const mockAccount: Account = {
    id: accountId,
    userId,
    user: undefined as any,
    categoryId: '223e4567-e89b-42d3-a456-426614174000',
    category: undefined as any,
    name: 'Mercado',
    type: AccountType.VARIABLE,
    description: null,
    initialValue: 500,
    currentBalance: 500,
    status: AccountStatus.ACTIVE,
    color: null,
    payments: [],
    createdAt: new Date(),
    updatedAt: new Date(),
    deletedAt: null,
  };

  const today = new Date().toISOString().slice(0, 10);
  const futureDate = new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString().slice(0, 10);

  const mockPayment: Payment = {
    id: paymentId,
    accountId,
    account: mockAccount,
    date: today,
    amount: 100,
    method: PaymentMethod.DEBIT,
    status: PaymentStatus.PAID,
    notes: null,
    createdAt: new Date(),
    updatedAt: new Date(),
  };

  beforeEach(async () => {
    accountsRepository = {
      findOne: jest.fn(),
      save: jest.fn(),
    };
    paymentsRepository = {
      create: jest.fn(),
      delete: jest.fn(),
      find: jest.fn(),
      findOne: jest.fn(),
      save: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        PaymentsService,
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

    service = module.get<PaymentsService>(PaymentsService);
  });

  it('records a paid payment and subtracts it from the account balance', async () => {
    const account = { ...mockAccount };
    const payment = { ...mockPayment };
    accountsRepository.findOne.mockResolvedValue(account);
    paymentsRepository.create.mockReturnValue(payment);
    paymentsRepository.save.mockResolvedValue(payment);

    await expect(
      service.recordPayment(userId, accountId, {
        date: today,
        amount: 100,
        method: PaymentMethod.DEBIT,
        status: PaymentStatus.PAID,
      }),
    ).resolves.toEqual(payment);

    expect(accountsRepository.save).toHaveBeenCalledWith(expect.objectContaining({ currentBalance: 400 }));
  });

  it('rejects paid future payments', async () => {
    accountsRepository.findOne.mockResolvedValue({ ...mockAccount });

    await expect(
      service.recordPayment(userId, accountId, {
        date: futureDate,
        amount: 100,
        method: PaymentMethod.DEBIT,
        status: PaymentStatus.PAID,
      }),
    ).rejects.toBeInstanceOf(BadRequestException);
  });

  it('allows future pending payments without changing balance', async () => {
    const account = { ...mockAccount };
    const payment = { ...mockPayment, date: futureDate, status: PaymentStatus.PENDING };
    accountsRepository.findOne.mockResolvedValue(account);
    paymentsRepository.create.mockReturnValue(payment);
    paymentsRepository.save.mockResolvedValue(payment);

    await service.recordPayment(userId, accountId, {
      date: futureDate,
      amount: 100,
      method: PaymentMethod.DEBIT,
      status: PaymentStatus.PENDING,
    });

    expect(accountsRepository.save).toHaveBeenCalledWith(expect.objectContaining({ currentBalance: 500 }));
  });

  it('rejects payments that make a variable account negative', async () => {
    accountsRepository.findOne.mockResolvedValue({ ...mockAccount, currentBalance: 50 });

    await expect(
      service.recordPayment(userId, accountId, {
        date: today,
        amount: 100,
        method: PaymentMethod.DEBIT,
        status: PaymentStatus.PAID,
      }),
    ).rejects.toBeInstanceOf(BadRequestException);
  });

  it('updates a paid payment amount and adjusts balance by the delta', async () => {
    const payment = { ...mockPayment, account: { ...mockAccount, currentBalance: 400 } };
    paymentsRepository.findOne.mockResolvedValue(payment);
    paymentsRepository.save.mockImplementation(async (saved: Payment) => saved);

    await expect(service.updatePayment(userId, paymentId, { amount: 150 })).resolves.toMatchObject({
      amount: 150,
    });

    expect(accountsRepository.save).toHaveBeenCalledWith(expect.objectContaining({ currentBalance: 350 }));
  });

  it('restores balance when deleting a paid payment', async () => {
    const payment = { ...mockPayment, account: { ...mockAccount, currentBalance: 400 } };
    paymentsRepository.findOne.mockResolvedValue(payment);
    paymentsRepository.delete.mockResolvedValue({ affected: 1, raw: {} });

    await service.deletePayment(userId, paymentId);

    expect(accountsRepository.save).toHaveBeenCalledWith(expect.objectContaining({ currentBalance: 500 }));
    expect(paymentsRepository.delete).toHaveBeenCalledWith({ id: paymentId });
  });
});
