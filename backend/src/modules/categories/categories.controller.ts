import { Controller, Get, Post, Patch, Delete, Body, Param, UseGuards, HttpCode, HttpStatus } from '@nestjs/common';
import { ApiTags, ApiBearerAuth, ApiOperation } from '@nestjs/swagger';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { CurrentUser } from '../auth/decorators/current-user.decorator';
import { User } from '@/database/entities';
import { CategoriesService } from './categories.service';
import { BulkDeleteCategoriesDto, CreateCategoryDto, UpdateCategoryDto } from './dtos';

@ApiTags('categories')
@Controller('api/categories')
export class CategoriesController {
  constructor(private categoriesService: CategoriesService) {}

  @Get()
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Listar categorias do usuário' })
  async findAll(@CurrentUser() user: User) {
    return this.categoriesService.findAll(user.id);
  }

  @Get(':id')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Obter categoria por id (do usuário)' })
  async findOne(@CurrentUser() user: User, @Param('id') id: string) {
    return this.categoriesService.findOne(user.id, id);
  }

  @Post()
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Criar nova categoria' })
  async create(@CurrentUser() user: User, @Body() dto: CreateCategoryDto) {
    return this.categoriesService.create(user.id, dto);
  }

  @Delete('bulk')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Deletar multiplas categorias (soft delete)' })
  async bulkDelete(@CurrentUser() user: User, @Body() dto: BulkDeleteCategoriesDto) {
    return this.categoriesService.bulkDelete(user.id, dto.categoryIds);
  }

  @Patch(':id')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Atualizar categoria' })
  async update(@CurrentUser() user: User, @Param('id') id: string, @Body() dto: UpdateCategoryDto) {
    return this.categoriesService.update(user.id, id, dto);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Deletar categoria (soft delete)' })
  async remove(@CurrentUser() user: User, @Param('id') id: string) {
    await this.categoriesService.remove(user.id, id);
  }
}
