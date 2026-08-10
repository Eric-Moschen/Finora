import { Injectable, NotFoundException, BadRequestException, Logger } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Category } from '@/database/entities/category.entity';
import { CreateCategoryDto, UpdateCategoryDto } from './dtos';

@Injectable()
export class CategoriesService {
  private readonly logger = new Logger(CategoriesService.name);

  constructor(
    @InjectRepository(Category)
    private categoriesRepository: Repository<Category>,
  ) {}

  async create(userId: string, dto: CreateCategoryDto): Promise<Category> {
    const existing = await this.categoriesRepository.findOne({
      where: { name: dto.name, user: { id: userId } as any },
    });

    if (existing) {
      throw new BadRequestException('Categoria com este nome já existe');
    }

    const category = this.categoriesRepository.create({
      name: dto.name,
      color: dto.color ?? null,
      icon: dto.icon ?? null,
      description: dto.description ?? null,
      user: { id: userId } as any,
    });

    return this.categoriesRepository.save(category);
  }

  async findAll(userId: string): Promise<Category[]> {
    return this.categoriesRepository.find({
      where: { user: { id: userId } as any },
      order: { name: 'ASC' },
    });
  }

  async findOne(userId: string, id: string): Promise<Category> {
    const category = await this.categoriesRepository.findOne({
      where: { id, user: { id: userId } as any },
    });

    if (!category) {
      throw new NotFoundException('Categoria não encontrada');
    }

    return category;
  }

  async update(userId: string, id: string, dto: UpdateCategoryDto): Promise<Category> {
    const category = await this.findOne(userId, id);

    if (dto.name && dto.name !== category.name) {
      const exists = await this.categoriesRepository.findOne({
        where: { name: dto.name, user: { id: userId } as any },
      });
      if (exists) throw new BadRequestException('Categoria com este nome já existe');
    }

    Object.assign(category, dto);
    return this.categoriesRepository.save(category);
  }

  async remove(userId: string, id: string): Promise<void> {
    const category = await this.findOne(userId, id);
    await this.categoriesRepository.softDelete({ id: category.id });
  }
}
