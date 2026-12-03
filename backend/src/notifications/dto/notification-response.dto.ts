import { Notification } from '../entity/notification.entity';
import { Topic } from '../../topics/entity/topic.entity';

export class NotificationTopicDto {
  id: string;
  title: string;

  constructor(topic: Topic) {
    this.id = topic.id;
    this.title = topic.title;
  }
}

export class NotificationResponseDto {
  id: string;
  message: string;
  isRead: boolean;
  topic: NotificationTopicDto;
  createdAt: Date;

  constructor(notification: Notification) {
    this.id = notification.id;
    this.message = notification.message;
    this.isRead = notification.isRead;
    this.topic = new NotificationTopicDto(notification.topic);
    this.createdAt = notification.createdAt;
  }
}