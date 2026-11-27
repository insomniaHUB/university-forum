import { Injectable, NotFoundException } from '@nestjs/common';
import { NotificationsRepository } from './notifications.repository';
import { NotificationResponseDto } from './dto/notification-response.dto';
import { Topic } from '../topics/entity/topic.entity';
import { User } from '../users/entity/user.entity';

@Injectable()
export class NotificationsService {
  constructor(private readonly notificationsRepository: NotificationsRepository) {}

  // Вызывается из CommentsService при новом комментарии
  async createForComment(topic: Topic, commenter: User): Promise<void> {
    // Не уведомляем автора о его собственном комментарии
    if (topic.author.id === commenter.id) {
      return;
    }
    await this.notificationsRepository.createAndSave({
      message: `${commenter.name} оставил(а) комментарий в вашей теме «${topic.title}»`,
      recipient: topic.author,
      topic,
      isRead: false,
    });
  }

  async findMy(userId: string): Promise<NotificationResponseDto[]> {
    const notifications = await this.notificationsRepository.findByRecipientId(userId);
    return notifications.map((n) => new NotificationResponseDto(n));
  }

  async unreadCount(userId: string): Promise<{ count: number }> {
    const count = await this.notificationsRepository.countUnread(userId);
    return { count };
  }

  async markRead(id: string, userId: string): Promise<NotificationResponseDto> {
    const notification = await this.notificationsRepository.findByIdForUser(id, userId);
    if (!notification) {
      throw new NotFoundException('Уведомление не найдено');
    }
    notification.isRead = true;
    const saved = await this.notificationsRepository.save(notification);
    return new NotificationResponseDto(saved);
  }

  async markAllRead(userId: string): Promise<void> {
    await this.notificationsRepository.markAllRead(userId);
  }
}