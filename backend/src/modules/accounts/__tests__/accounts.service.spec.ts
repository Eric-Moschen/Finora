import { BadRequestException } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Account, AccountStatus, AccountType } from '@/database/entities';
import { CategoriesService } from '../../categories/categories.service';
import { AccountsService } from '../accounts.service';

type MockRepository = {
  create: jest.Mock;
  findAndCount: jest.Mock;
  findOne: jest.Mock;
  save: jest.Mock;
};

describe('AccountsService', () => {
  let service: AccountsService;
  let accountsRepository: MockRepository;
  let categoriesService: { findOne: jest.Mock };

  const userId = '123e4567-e89b-42d3-a456-426614174000';
  const categoryId = '223e4567-e89b-42d3-a456-426614174000';
  const accountId = '323e4567-e89b-42d3-a456-426614174000';

  const mockAccount: Account = {
    id: accountId,
    userId,
    user: undefined as any,
    categoryId,
    category: undefined as any,
    name: 'Mercado',
    type: AccountType.VARIABLE,
    description: null,
    initialValue: 500,
    currentBalance: 500,
    status: AccountStatus.ACTIVE,
    color: '#1976D2',
    payments: [],
    createdAt: new Date(),
    updatedAt: new Date(),
    deletedAt: null,
  };

  beforeEach(async () => {
    accountsRepository = {
      create: jest.fn(),
      findAndCount: jest.fn(),
      findOne: jest.fn(),
      save: jest.fn(),
    };
    categoriesService = {
      findOne: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AccountsService,
        {
          provide: getRepositoryToken(Account),
          useValue: accountsRepository,
        },
        {
          provide: CategoriesService,
          useValue: categoriesService,
        },
      ],
    }).compile();

    service = module.get<AccountsService>(AccountsService);
  });

  it('creates an account with currentBalance equal to initialValue', async () => {
    categoriesService.findOne.mockResolvedValue({});
    accountsRepository.create.mockReturnValue(mockAccount);
    accountsRepository.save.mockResolvedValue(mockAccount);

    await expect(
      service.create(userId, {
        categoryId,
        name: mockAccount.name,
        type: AccountType.VARIABLE,
        initialValue: 500,
        color: '#1976D2',
      }),
    ).resolves.toEqual(mockAccount);

    expect(categoriesService.findOne).toHaveBeenCalledWith(userId, categoryId);
    expect(accountsRepository.create).toHaveBeenCalledWith(
      expect.objectContaining({
        userId,
        categoryId,
        initialValue: 500,
        currentBalance: 500,
      }),
    );
  });

  it('returns paginated accounts with filters scoped to the user', async () => {
    accountsRepository.findAndCount.mockResolvedValue([[mockAccount], 1]);

    await expect(
      service.findAll(userId, {
        type: AccountType.VARIABLE,
        status: AccountStatus.ACTIVE,
        categoryId,
        page: 2,
        limit: 10,
      }),
    ).resolves.toEqual({
      data: [mockAccount],
      meta: { page: 2, limit: 10, total: 1, totalPages: 1 },
    });

    expect(accountsRepository.findAndCount).toHaveBeenCalledWith(
      expect.objectContaining({
        where: { userId, type: AccountType.VARIABLE, status: AccountStatus.ACTIVE, categoryId },
        skip: 10,
        take: 10,
      }),
    );
  });

  it('updates initialValue by applying the difference to currentBalance', async () => {
    const account = { ...mockAccount, initialValue: 500, currentBalance: 300 };
    accountsRepository.findOne.mockResolvedValue(account);
    accountsRepository.save.mockImplementation(async (saved: Account) => saved);

    await expect(service.update(userId, accountId, { initialValue: 700 })).resolves.toMatchObject({
      initialValue: 700,
      currentBalance: 500,
    });
  });

  it('rejects updates that make a variable account negative', async () => {
    const account = { ...mockAccount, initialValue: 500, currentBalance: 100 };
    accountsRepository.findOne.mockResolvedValue(account);

    await expect(service.update(userId, accountId, { initialValue: 0 })).rejects.toBeInstanceOf(
      BadRequestException,
    );
  });
});
