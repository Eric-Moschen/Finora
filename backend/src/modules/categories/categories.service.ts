import { Injectable, NotFoundException, BadRequestException, Logger } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { In, Repository } from 'typeorm';
import { Category } from '@/database/entities/category.entity';
import { CreateCategoryDto, UpdateCategoryDto } from './dtos';

@Injectable()
export class CategoriesService {
  private readonly logger = new Logger(CategoriesService.name);
  private readonly defaultCategoryName = 'Sem Categoria';

  constructor(
    @InjectRepository(Category)
    private categoriesRepository: Repository<Category>,
  ) {}

  async create(userId: string, dto: CreateCategoryDto): Promise<Category> {
    const existing = await this.categoriesRepository.findOne({
      where: { name: dto.name, userId },
    });

    if (existing) {
      throw new BadRequestException('Categoria com este nome já existe');
    }

    const category = this.categoriesRepository.create({
      name: dto.name,
      color: dto.color ?? null,
      icon: dto.icon ?? null,
      description: dto.description ?? null,
      userId,
    });

    return this.categoriesRepository.save(category);
  }

  async findAll(userId: string): Promise<Category[]> {
    return this.categoriesRepository.find({
      where: { userId },
      order: { name: 'ASC' },
    });
  }

  async findOne(userId: string, id: string): Promise<Category> {
    const category = await this.categoriesRepository.findOne({
      where: { id, userId },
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
        where: { name: dto.name, userId },
      });
      if (exists) throw new BadRequestException('Categoria com este nome já existe');
    }

    Object.assign(category, dto);
    return this.categoriesRepository.save(category);
  }

  async remove(userId: string, id: string): Promise<void> {
    const category = await this.findOne(userId, id);
    await this.categoriesRepository.softDelete({ id: category.id, userId });
  }

  async bulkDelete(userId: string, categoryIds: string[]): Promise<{ deletedCount: number }> {
    const uniqueIds = [...new Set(categoryIds)];
    const categories = await this.categoriesRepository.find({
      where: { id: In(uniqueIds), userId },
    });

    if (categories.length !== uniqueIds.length) {
      throw new NotFoundException('Uma ou mais categorias nao foram encontradas');
    }

    const result = await this.categoriesRepository.softDelete({
      id: In(uniqueIds),
      userId,
    });

    return { deletedCount: result.affected ?? 0 };
  }

  async createDefaultCategory(userId: string): Promise<Category> {
    const existing = await this.categoriesRepository.findOne({
      where: { name: this.defaultCategoryName, userId },
    });

    if (existing) {
      return existing;
    }

    const category = this.categoriesRepository.create({
      name: this.defaultCategoryName,
      color: '#9E9E9E',
      icon: 'category',
      description: 'Categoria padrao para itens sem classificacao',
      userId,
    });

    const savedCategory = await this.categoriesRepository.save(category);
    this.logger.log(`Default category created for user ${userId}`);
    return savedCategory;
  }
}
