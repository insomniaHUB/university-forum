import { TopicResponseDto } from './topic-response.dto';

export class TopicListResponseDto {
  items: TopicResponseDto[];
  total: number;
  page: number;
  limit: number;

  constructor(items: TopicResponseDto[], total: number, page: number, limit: number) {
    this.items = items;
    this.total = total;
    this.page = page;
    this.limit = limit;
  }
}