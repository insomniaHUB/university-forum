import { Comment } from '../entity/comment.entity';
import { TopicAuthorDto } from '../../topics/dto/topic-response.dto';

export class CommentResponseDto {
  id: string;
  content: string;
  imageUrl: string | null;
  author: TopicAuthorDto;
  createdAt: Date;
  updatedAt: Date;

  constructor(comment: Comment) {
    this.id = comment.id;
    this.content = comment.content;
    this.imageUrl = comment.imageUrl;
    this.author = new TopicAuthorDto(comment.author);
    this.createdAt = comment.createdAt;
    this.updatedAt = comment.updatedAt;
  }
}