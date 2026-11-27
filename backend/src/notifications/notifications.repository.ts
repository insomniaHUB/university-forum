import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Notification } from './entity/notification.entity';

@Injectable()
export class NotificationsRepository {
  constructor(
    @InjectRepository(Notification)
    private readonly repository: Repository<Notification>,
  ) {}

  async createAndSave(data: Partial<Notification>): Promise<Notification> {
    const notification = this.repository.create(data);
    return this.repository.save(notification);
  }

  // Уведомления пользователя, новые сверху
  async findByRecipientId(recipientId: string): Promise<Notification[]> {
    return this.repository.find({
      where: { recipient: { id: recipientId } },
      order: { createdAt: 'DESC' },
    });
  }

  // Счётчик для колокольчика
  async countUnread(recipientId: string): Promise<number> {
    return this.repository.count({
      where: { recipient: { id: recipientId }, isRead: false },
    });
  }

  // Ищем сразу с фильтром по получателю — чужое уведомление не найдётся
  async findByIdForUser(id: string, recipientId: string): Promise<Notification | null> {
    return this.repository.findOne({
      where: { id, recipient: { id: recipientId } },
    });
  }

  async save(notification: Notification): Promise<Notification> {
    return this.repository.save(notification);
  }

  async markAllRead(recipientId: string): Promise<void> {
    const unread = await this.repository.find({
      where: { recipient: { id: recipientId }, isRead: false },
    });
    for (const notification of unread) {
      notification.isRead = true;
    }
    await this.repository.save(unread);
  }
}