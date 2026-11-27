import { Category } from '../entity/category.entity';

export class CategoryResponseDto {
  id: string;
  name: string;
  description: string;

  constructor(category: Category) {
    this.id = category.id;
    this.name = category.name;
    this.description = category.description;
  }
}