import { Injectable, NotFoundException, OnModuleInit } from '@nestjs/common';
import { CategoriesRepository } from './categories.repository';
import { CategoryResponseDto } from './dto/category-response.dto';

const DEFAULT_CATEGORIES = [
  { name: 'Общие вопросы', description: 'Вопросы о жизни университета' },
  { name: 'Факультеты', description: 'Обсуждения факультетов и направлений' },
  { name: 'Доска объявлений', description: 'Объявления студентов для студентов' },
  { name: 'Учеба и материалы', description: 'Конспекты, задания и подготовка к экзаменам' },
];

@Injectable()
export class CategoriesService implements OnModuleInit {
  constructor(private readonly categoriesRepository: CategoriesRepository) {}

  async onModuleInit(): Promise<void> {
    const count = await this.categoriesRepository.count();
    if (count === 0) {
      await this.categoriesRepository.createMany(DEFAULT_CATEGORIES);
    }
  }

  async findAll(): Promise<CategoryResponseDto[]> {
    const categories = await this.categoriesRepository.findAll();
    return categories.map((category) => new CategoryResponseDto(category));
  }

  async findById(id: string): Promise<CategoryResponseDto> {
    const category = await this.categoriesRepository.findById(id);
    if (!category) {
      throw new NotFoundException('Категория не найдена');
    }
    return new CategoryResponseDto(category);
  }
}