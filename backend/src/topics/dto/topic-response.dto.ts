import { Topic } from '../entity/topic.entity';
import { User } from '../../users/entity/user.entity';
import { UserRole } from '../../users/enums/user-role.enum';
import { CategoryResponseDto } from '../../categories/dto/category-response.dto';

// Короткая инфа об авторе — без email и пароля
export class TopicAuthorDto {
  id: string;
  name: string;
  role: UserRole;

  constructor(user: User) {
    this.id = user.id;
    this.name = user.name;
    this.role = user.role;
  }
}

export class TopicResponseDto {
  id: string;
  title: string;
  content: string;
  imageUrl: string | null;
  author: TopicAuthorDto;
  category: CategoryResponseDto;
  createdAt: Date;
  updatedAt: Date;

  constructor(topic: Topic) {
    this.id = topic.id;
    this.title = topic.title;
    this.content = topic.content;
    this.imageUrl = topic.imageUrl;
    this.author = new TopicAuthorDto(topic.author);
    this.category = new CategoryResponseDto(topic.category);
    this.createdAt = topic.createdAt;
    this.updatedAt = topic.updatedAt;
  }
}