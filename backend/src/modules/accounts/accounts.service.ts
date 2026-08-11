import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { FindOptionsWhere, Repository } from 'typeorm';
import { Account, AccountStatus, AccountType } from '@/database/entities';
import { CategoriesService } from '../categories/categories.service';
import { AccountFiltersDto, CreateAccountDto, UpdateAccountDto } from './dtos';

type PaginatedAccounts = {
  data: Account[];
  meta: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
};

@Injectable()
export class AccountsService {
  constructor(
    @InjectRepository(Account)
    private accountsRepository: Repository<Account>,
    private categoriesService: CategoriesService,
  ) {}

  async create(userId: string, dto: CreateAccountDto): Promise<Account> {
    await this.categoriesService.findOne(userId, dto.categoryId);

    const account = this.accountsRepository.create({
      userId,
      categoryId: dto.categoryId,
      name: dto.name,
      type: dto.type,
      description: dto.description ?? null,
      initialValue: this.toMoney(dto.initialValue),
      currentBalance: this.toMoney(dto.initialValue),
      status: AccountStatus.ACTIVE,
      color: dto.color ?? null,
    });

    return this.accountsRepository.save(account);
  }

  async findAll(userId: string, filters: AccountFiltersDto): Promise<PaginatedAccounts> {
    const page = filters.page ?? 1;
    const limit = filters.limit ?? 20;
    const where: FindOptionsWhere<Account> = { userId };

    if (filters.type) where.type = filters.type;
    if (filters.status) where.status = filters.status;
    if (filters.categoryId) where.categoryId = filters.categoryId;

    const [data, total] = await this.accountsRepository.findAndCount({
      where,
      relations: ['category'],
      order: { createdAt: 'DESC' },
      skip: (page - 1) * limit,
      take: limit,
    });

    return {
      data,
      meta: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  async findOne(userId: string, accountId: string): Promise<Account> {
    const account = await this.accountsRepository.findOne({
      where: { id: accountId, userId },
      relations: ['category'],
    });

    if (!account) {
      throw new NotFoundException('Conta nao encontrada');
    }

    return account;
  }

  async update(userId: string, accountId: string, dto: UpdateAccountDto): Promise<Account> {
    const account = await this.findOne(userId, accountId);

    if (dto.categoryId && dto.categoryId !== account.categoryId) {
      await this.categoriesService.findOne(userId, dto.categoryId);
      account.categoryId = dto.categoryId;
    }

    if (dto.name !== undefined) account.name = dto.name;
    if (dto.type !== undefined) account.type = dto.type;
    if (dto.description !== undefined) account.description = dto.description ?? null;
    if (dto.color !== undefined) account.color = dto.color ?? null;

    if (dto.initialValue !== undefined) {
      const nextInitialValue = this.toMoney(dto.initialValue);
      const balanceDelta = this.toMoney(nextInitialValue - account.initialValue);
      const nextBalance = this.toMoney(account.currentBalance + balanceDelta);
      this.ensureVariableBalance(account.type, nextBalance);
      account.initialValue = nextInitialValue;
      account.currentBalance = nextBalance;
    }

    this.ensureVariableBalance(account.type, account.currentBalance);

    return this.accountsRepository.save(account);
  }

  async updateStatus(
    userId: string,
    accountId: string,
    status: AccountStatus,
  ): Promise<Account> {
    const account = await this.findOne(userId, accountId);
    account.status = status;
    return this.accountsRepository.save(account);
  }

  async getBalance(
    userId: string,
    accountId: string,
  ): Promise<{ accountId: string; currentBalance: number; status: AccountStatus }> {
    const account = await this.findOne(userId, accountId);

    return {
      accountId: account.id,
      currentBalance: account.currentBalance,
      status: account.status,
    };
  }

  private ensureVariableBalance(type: AccountType, balance: number): void {
    if (type === AccountType.VARIABLE && balance < 0) {
      throw new BadRequestException('Saldo de conta variavel nao pode ficar negativo');
    }
  }

  private toMoney(value: number): number {
    return Math.round(Number(value) * 100) / 100;
  }
}
