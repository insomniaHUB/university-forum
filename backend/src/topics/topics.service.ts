import { ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { TopicsRepository } from './topics.repository';
import { CategoriesRepository } from '../categories/categories.repository';
import { User } from '../users/entity/user.entity';
import { UserRole } from '../users/enums/user-role.enum';
import { Topic } from './entity/topic.entity';
import { CreateTopicDto } from './dto/create-topic.dto';
import { UpdateTopicDto } from './dto/update-topic.dto';
import { FindTopicsQueryDto } from './dto/find-topics-query.dto';
import { TopicResponseDto } from './dto/topic-response.dto';
import { TopicListResponseDto } from './dto/topic-list-response.dto';

@Injectable()
export class TopicsService {
  constructor(
    private readonly topicsRepository: TopicsRepository,
    private readonly categoriesRepository: CategoriesRepository,
  ) {}

  async findAll(query: FindTopicsQueryDto): Promise<TopicListResponseDto> {
    const page = query.page ?? 1;
    const limit = query.limit ?? 20;
    const [topics, total] = await this.topicsRepository.findMany({
      categoryId: query.categoryId,
      q: query.q,
      page,
      limit,
    });
    return new TopicListResponseDto(
      topics.map((topic) => new TopicResponseDto(topic)),
      total,
      page,
      limit,
    );
  }

  async findById(id: string): Promise<TopicResponseDto> {
    const topic = await this.getEntityOrFail(id);
    return new TopicResponseDto(topic);
  }

  async create(
    dto: CreateTopicDto,
    author: User,
    imageUrl: string | null,
  ): Promise<TopicResponseDto> {
    const category = await this.categoriesRepository.findById(dto.categoryId);
    if (!category) {
      throw new NotFoundException('Категория не найдена');
    }
    const topic = await this.topicsRepository.createAndSave({
      title: dto.title,
      content: dto.content,
      imageUrl,
      author,
      category,
    });
    return new TopicResponseDto(topic);
  }

  async update(id: string, dto: UpdateTopicDto, user: User): Promise<TopicResponseDto> {
    const topic = await this.getEntityOrFail(id);
    // Редактировать может только автор (ТЗ)
    if (topic.author.id !== user.id) {
      throw new ForbiddenException('Редактировать тему может только автор');
    }
    if (dto.title !== undefined) topic.title = dto.title;
    if (dto.content !== undefined) topic.content = dto.content;
    if (dto.categoryId) {
      const category = await this.categoriesRepository.findById(dto.categoryId);
      if (!category) {
        throw new NotFoundException('Категория не найдена');
      }
      topic.category = category;
    }
    const saved = await this.topicsRepository.save(topic);
    return new TopicResponseDto(saved);
  }

  async remove(id: string, user: User): Promise<void> {
    const topic = await this.getEntityOrFail(id);
    // Удалить может автор или преподаватель-модератор (ТЗ)
    if (topic.author.id !== user.id && user.role !== UserRole.TEACHER) {
      throw new ForbiddenException('Удалить тему может только автор или преподаватель');
    }
    await this.topicsRepository.remove(topic);
  }

  private async getEntityOrFail(id: string): Promise<Topic> {
    const topic = await this.topicsRepository.findById(id);
    if (!topic) {
      throw new NotFoundException('Тема не найдена');
    }
    return topic;
  }
}