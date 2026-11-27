import { IsNotEmpty, IsString, IsUUID, MaxLength } from 'class-validator';

export class CreateTopicDto {
  @IsString({ message: 'Заголовок должен быть строкой' })
  @IsNotEmpty({ message: 'Заголовок обязателен' })
  @MaxLength(200, { message: 'Заголовок не должен превышать 200 символов' })
  title: string;

  @IsString({ message: 'Текст должен быть строкой' })
  @IsNotEmpty({ message: 'Текст темы обязателен' })
  content: string;

  @IsUUID('all', { message: 'Некорректный categoryId' })
  @IsNotEmpty({ message: 'Категория обязательна' })
  categoryId: string;
}