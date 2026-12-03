import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { FindOptionsWhere, ILike, Repository } from 'typeorm';
import { Topic } from './entity/topic.entity';

export interface FindTopicsOptions {
  categoryId?: string;
  q?: string;
  page: number;
  limit: number;
}

@Injectable()
export class TopicsRepository {
  constructor(
    @InjectRepository(Topic)
    private readonly repository: Repository<Topic>,
  ) {}

  // Список тем: фильтр по категории + поиск + пагинация, сначала новые
  async findMany(options: FindTopicsOptions): Promise<[Topic[], number]> {
    const base: FindOptionsWhere<Topic> = {};
    if (options.categoryId) {
      base.category = { id: options.categoryId };
    }

    // Поиск по заголовку ИЛИ тексту (ILIKE — без учёта регистра)
    let where: FindOptionsWhere<Topic> | FindOptionsWhere<Topic>[] = base;
    if (options.q) {
      const pattern = `%${options.q}%`;
      where = [
        { ...base, title: ILike(pattern) },
        { ...base, content: ILike(pattern) },
      ];
    }

    return this.repository.findAndCount({
      where,
      order: { createdAt: 'DESC' },
      skip: (options.page - 1) * options.limit,
      take: options.limit,
    });
  }

  async findById(id: string): Promise<Topic | null> {
    return this.repository.findOne({ where: { id } });
  }

  async createAndSave(data: Partial<Topic>): Promise<Topic> {
    const topic = this.repository.create(data);
    return this.repository.save(topic);
  }

  async save(topic: Topic): Promise<Topic> {
    return this.repository.save(topic);
  }

  async remove(topic: Topic): Promise<void> {
    await this.repository.remove(topic);
  }
}