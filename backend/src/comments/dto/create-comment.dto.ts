import { IsNotEmpty, IsString } from 'class-validator';

export class CreateCommentDto {
  @IsString({ message: 'Текст должен быть строкой' })
  @IsNotEmpty({ message: 'Текст комментария обязателен' })
  content: string;
}