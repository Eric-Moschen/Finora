import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Between, LessThanOrEqual, MoreThanOrEqual, Repository } from 'typeorm';
import {
  Account,
  AccountType,
  Payment,
  PaymentStatus,
} from '@/database/entities';
import { CreatePaymentDto, PaymentFiltersDto, UpdatePaymentDto } from './dtos';

@Injectable()
export class PaymentsService {
  constructor(
    @InjectRepository(Account)
    private accountsRepository: Repository<Account>,
    @InjectRepository(Payment)
    private paymentsRepository: Repository<Payment>,
  ) {}

  async recordPayment(
    userId: string,
    accountId: string,
    dto: CreatePaymentDto,
  ): Promise<Payment> {
    const account = await this.findAccount(userId, accountId);
    const status = dto.status ?? PaymentStatus.PAID;

    this.ensurePaymentDateAllowed(dto.date, status);
    this.ensurePaidDeltaAllowed(account, dto.amount, status);

    const payment = this.paymentsRepository.create({
      accountId,
      date: dto.date,
      amount: this.toMoney(dto.amount),
      method: dto.method,
      status,
      notes: dto.notes ?? null,
    });

    account.currentBalance = this.applyPaidDelta(account.currentBalance, dto.amount, status);
    await this.accountsRepository.save(account);

    return this.paymentsRepository.save(payment);
  }

  async getPaymentsByAccount(
    userId: string,
    accountId: string,
    filters: PaymentFiltersDto,
  ): Promise<Payment[]> {
    await this.findAccount(userId, accountId);

    if (filters.startDate && filters.endDate && filters.startDate > filters.endDate) {
      throw new BadRequestException('Data inicial nao pode ser maior que a data final');
    }

    return this.paymentsRepository.find({
      where: {
        accountId,
        status: filters.status,
        date: this.buildDateFilter(filters),
      },
      order: { date: 'DESC', createdAt: 'DESC' },
    });
  }

  async updatePayment(
    userId: string,
    paymentId: string,
    dto: UpdatePaymentDto,
  ): Promise<Payment> {
    const payment = await this.findPaymentForUser(userId, paymentId);
    const account = payment.account;
    const nextDate = dto.date ?? payment.date;
    const nextAmount = this.toMoney(dto.amount ?? payment.amount);
    const nextStatus = dto.status ?? payment.status;

    this.ensurePaymentDateAllowed(nextDate, nextStatus);

    const oldPaidAmount = payment.status === PaymentStatus.PAID ? payment.amount : 0;
    const nextPaidAmount = nextStatus === PaymentStatus.PAID ? nextAmount : 0;
    const paidDelta = this.toMoney(nextPaidAmount - oldPaidAmount);
    const nextBalance = this.toMoney(account.currentBalance - paidDelta);

    this.ensureVariableBalance(account.type, nextBalance);

    account.currentBalance = nextBalance;
    payment.date = nextDate;
    payment.amount = nextAmount;
    payment.method = dto.method ?? payment.method;
    payment.status = nextStatus;
    payment.notes = dto.notes !== undefined ? dto.notes ?? null : payment.notes;

    await this.accountsRepository.save(account);
    return this.paymentsRepository.save(payment);
  }

  async deletePayment(userId: string, paymentId: string): Promise<void> {
    const payment = await this.findPaymentForUser(userId, paymentId);

    if (payment.status === PaymentStatus.PAID) {
      payment.account.currentBalance = this.toMoney(
        payment.account.currentBalance + payment.amount,
      );
      await this.accountsRepository.save(payment.account);
    }

    await this.paymentsRepository.delete({ id: payment.id });
  }

  private async findAccount(userId: string, accountId: string): Promise<Account> {
    const account = await this.accountsRepository.findOne({
      where: { id: accountId, userId },
    });

    if (!account) {
      throw new NotFoundException('Conta nao encontrada');
    }

    return account;
  }

  private async findPaymentForUser(userId: string, paymentId: string): Promise<Payment> {
    const payment = await this.paymentsRepository.findOne({
      where: { id: paymentId },
      relations: ['account'],
    });

    if (!payment || payment.account.userId !== userId) {
      throw new NotFoundException('Pagamento nao encontrado');
    }

    return payment;
  }

  private ensurePaymentDateAllowed(date: string, status: PaymentStatus): void {
    const today = new Date().toISOString().slice(0, 10);

    if (status !== PaymentStatus.PENDING && date > today) {
      throw new BadRequestException(
        'Data de pagamento nao pode ser futura, exceto para agendamentos pendentes',
      );
    }
  }

  private ensurePaidDeltaAllowed(
    account: Account,
    amount: number,
    status: PaymentStatus,
  ): void {
    if (status !== PaymentStatus.PAID) {
      return;
    }

    const nextBalance = this.toMoney(account.currentBalance - amount);
    this.ensureVariableBalance(account.type, nextBalance);
  }

  private ensureVariableBalance(type: AccountType, balance: number): void {
    if (type === AccountType.VARIABLE && balance < 0) {
      throw new BadRequestException('Saldo de conta variavel nao pode ficar negativo');
    }
  }

  private applyPaidDelta(balance: number, amount: number, status: PaymentStatus): number {
    if (status !== PaymentStatus.PAID) {
      return this.toMoney(balance);
    }

    return this.toMoney(balance - amount);
  }

  private buildDateFilter(filters: PaymentFiltersDto) {
    if (filters.startDate && filters.endDate) {
      return Between(filters.startDate, filters.endDate);
    }

    if (filters.startDate) {
      return MoreThanOrEqual(filters.startDate);
    }

    if (filters.endDate) {
      return LessThanOrEqual(filters.endDate);
    }

    return undefined;
  }

  private toMoney(value: number): number {
    return Math.round(Number(value) * 100) / 100;
  }
}
