import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Comment } from './entity/comment.entity';

@Injectable()
export class CommentsRepository {
  constructor(
    @InjectRepository(Comment)
    private readonly repository: Repository<Comment>,
  ) {}

  // Комментарии темы от старых к новым (ТЗ)
  async findByTopicId(topicId: string): Promise<Comment[]> {
    return this.repository.find({
      where: { topic: { id: topicId } },
      order: { createdAt: 'ASC' },
    });
  }

  async findById(id: string): Promise<Comment | null> {
    return this.repository.findOne({ where: { id } });
  }

  async createAndSave(data: Partial<Comment>): Promise<Comment> {
    const comment = this.repository.create(data);
    return this.repository.save(comment);
  }

  async save(comment: Comment): Promise<Comment> {
    return this.repository.save(comment);
  }

  async remove(comment: Comment): Promise<void> {
    await this.repository.remove(comment);
  }
}