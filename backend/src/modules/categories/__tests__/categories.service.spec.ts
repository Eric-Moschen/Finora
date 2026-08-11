import { BadRequestException, NotFoundException } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Category } from '@/database/entities/category.entity';
import { CategoriesService } from '../categories.service';

type MockRepository = {
  findOne: jest.Mock;
  find: jest.Mock;
  create: jest.Mock;
  save: jest.Mock;
  softDelete: jest.Mock;
};

describe('CategoriesService', () => {
  let service: CategoriesService;
  let categoriesRepository: MockRepository;

  const userId = '123e4567-e89b-42d3-a456-426614174000';
  const categoryId = '223e4567-e89b-42d3-a456-426614174000';
  const mockCategory: Category = {
    id: categoryId,
    userId,
    user: undefined as any,
    name: 'Alimentacao',
    color: '#FF9900',
    icon: 'utensils',
    description: 'Gastos com alimentacao',
    createdAt: new Date(),
    updatedAt: new Date(),
    deletedAt: null,
  };

  beforeEach(async () => {
    categoriesRepository = {
      findOne: jest.fn(),
      find: jest.fn(),
      create: jest.fn(),
      save: jest.fn(),
      softDelete: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        CategoriesService,
        {
          provide: getRepositoryToken(Category),
          useValue: categoriesRepository,
        },
      ],
    }).compile();

    service = module.get<CategoriesService>(CategoriesService);
  });

  it('creates a category for the authenticated user', async () => {
    categoriesRepository.findOne.mockResolvedValue(null);
    categoriesRepository.create.mockReturnValue(mockCategory);
    categoriesRepository.save.mockResolvedValue(mockCategory);

    await expect(
      service.create(userId, {
        name: mockCategory.name,
        color: mockCategory.color!,
        icon: mockCategory.icon!,
        description: mockCategory.description!,
      }),
    ).resolves.toEqual(mockCategory);

    expect(categoriesRepository.findOne).toHaveBeenCalledWith({
      where: { name: mockCategory.name, userId },
    });
    expect(categoriesRepository.create).toHaveBeenCalledWith({
      name: mockCategory.name,
      color: mockCategory.color,
      icon: mockCategory.icon,
      description: mockCategory.description,
      userId,
    });
  });

  it('rejects duplicate category names for the same user', async () => {
    categoriesRepository.findOne.mockResolvedValue(mockCategory);

    await expect(service.create(userId, { name: mockCategory.name })).rejects.toBeInstanceOf(
      BadRequestException,
    );
  });

  it('lists only categories from the authenticated user', async () => {
    categoriesRepository.find.mockResolvedValue([mockCategory]);

    await expect(service.findAll(userId)).resolves.toEqual([mockCategory]);

    expect(categoriesRepository.find).toHaveBeenCalledWith({
      where: { userId },
      order: { name: 'ASC' },
    });
  });

  it('throws when the category does not belong to the user', async () => {
    categoriesRepository.findOne.mockResolvedValue(null);

    await expect(service.findOne(userId, categoryId)).rejects.toBeInstanceOf(NotFoundException);
  });

  it('updates a category after checking ownership', async () => {
    categoriesRepository.findOne
      .mockResolvedValueOnce(mockCategory)
      .mockResolvedValueOnce(null);
    categoriesRepository.save.mockImplementation(async (category: Category) => category);

    await expect(service.update(userId, categoryId, { name: 'Mercado' })).resolves.toMatchObject({
      name: 'Mercado',
    });
  });

  it('soft deletes a single category owned by the user', async () => {
    categoriesRepository.findOne.mockResolvedValue(mockCategory);
    categoriesRepository.softDelete.mockResolvedValue({ affected: 1, raw: {} });

    await service.remove(userId, categoryId);

    expect(categoriesRepository.softDelete).toHaveBeenCalledWith({ id: categoryId, userId });
  });

  it('bulk deletes categories only when all ids belong to the user', async () => {
    categoriesRepository.find.mockResolvedValue([mockCategory]);
    categoriesRepository.softDelete.mockResolvedValue({ affected: 1, raw: {} });

    await expect(service.bulkDelete(userId, [categoryId])).resolves.toEqual({ deletedCount: 1 });

    expect(categoriesRepository.softDelete).toHaveBeenCalledWith(
      expect.objectContaining({ userId }),
    );
  });

  it('rejects bulk delete when any category is missing or from another user', async () => {
    categoriesRepository.find.mockResolvedValue([]);

    await expect(service.bulkDelete(userId, [categoryId])).rejects.toBeInstanceOf(
      NotFoundException,
    );
    expect(categoriesRepository.softDelete).not.toHaveBeenCalled();
  });

  it('creates the default category when missing', async () => {
    const defaultCategory = { ...mockCategory, name: 'Sem Categoria' };
    categoriesRepository.findOne.mockResolvedValue(null);
    categoriesRepository.create.mockReturnValue(defaultCategory);
    categoriesRepository.save.mockResolvedValue(defaultCategory);

    await expect(service.createDefaultCategory(userId)).resolves.toEqual(defaultCategory);

    expect(categoriesRepository.create).toHaveBeenCalledWith({
      name: 'Sem Categoria',
      color: '#9E9E9E',
      icon: 'category',
      description: 'Categoria padrao para itens sem classificacao',
      userId,
    });
  });

  it('returns the existing default category when it already exists', async () => {
    categoriesRepository.findOne.mockResolvedValue(mockCategory);

    await expect(service.createDefaultCategory(userId)).resolves.toEqual(mockCategory);

    expect(categoriesRepository.create).not.toHaveBeenCalled();
    expect(categoriesRepository.save).not.toHaveBeenCalled();
  });
});
