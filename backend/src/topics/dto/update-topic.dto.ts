import { IsOptional, IsString, IsUUID, MaxLength, MinLength } from 'class-validator';

export class UpdateTopicDto {
  @IsOptional()
  @IsString()
  @MinLength(1, { message: 'Заголовок не может быть пустым' })
  @MaxLength(200)
  title?: string;

  @IsOptional()
  @IsString()
  @MinLength(1, { message: 'Текст не может быть пустым' })
  content?: string;

  @IsOptional()
  @IsUUID('all', { message: 'Некорректный categoryId' })
  categoryId?: string;
}