import { ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { CommentsRepository } from './comments.repository';
import { TopicsRepository } from '../topics/topics.repository';
import { User } from '../users/entity/user.entity';
import { UserRole } from '../users/enums/user-role.enum';
import { Comment } from './entity/comment.entity';
import { Topic } from '../topics/entity/topic.entity';
import { CreateCommentDto } from './dto/create-comment.dto';
import { UpdateCommentDto } from './dto/update-comment.dto';
import { CommentResponseDto } from './dto/comment-response.dto';
import { NotificationsService } from '../notifications/notifications.service';

@Injectable()
export class CommentsService {
  constructor(
    private readonly commentsRepository: CommentsRepository,
    private readonly topicsRepository: TopicsRepository,
    private readonly notificationsService: NotificationsService,
  ) {}

  async findByTopic(topicId: string): Promise<CommentResponseDto[]> {
    await this.getTopicOrFail(topicId);
    const comments = await this.commentsRepository.findByTopicId(topicId);
    return comments.map((comment) => new CommentResponseDto(comment));
  }

  async create(
    topicId: string,
    dto: CreateCommentDto,
    author: User,
    imageUrl: string | null,
  ): Promise<CommentResponseDto> {
    const topic = await this.getTopicOrFail(topicId);
    const comment = await this.commentsRepository.createAndSave({
      content: dto.content,
      imageUrl,
      author,
      topic,
    });
    await this.notificationsService.createForComment(topic, author);
    return new CommentResponseDto(comment);
  }

  async update(id: string, dto: UpdateCommentDto, user: User): Promise<CommentResponseDto> {
    const comment = await this.getEntityOrFail(id);
    // Редактировать может только автор (ТЗ)
    if (comment.author.id !== user.id) {
      throw new ForbiddenException('Редактировать комментарий может только автор');
    }
    if (dto.content !== undefined) comment.content = dto.content;
    const saved = await this.commentsRepository.save(comment);
    return new CommentResponseDto(saved);
  }

  async remove(id: string, user: User): Promise<void> {
    const comment = await this.getEntityOrFail(id);
    // Удалить может автор или преподаватель-модератор (ТЗ)
    if (comment.author.id !== user.id && user.role !== UserRole.TEACHER) {
      throw new ForbiddenException('Удалить комментарий может только автор или преподаватель');
    }
    await this.commentsRepository.remove(comment);
  }

  private async getEntityOrFail(id: string): Promise<Comment> {
    const comment = await this.commentsRepository.findById(id);
    if (!comment) {
      throw new NotFoundException('Комментарий не найден');
    }
    return comment;
  }

  private async getTopicOrFail(topicId: string): Promise<Topic> {
    const topic = await this.topicsRepository.findById(topicId);
    if (!topic) {
      throw new NotFoundException('Тема не найдена');
    }
    return topic;
  }
}