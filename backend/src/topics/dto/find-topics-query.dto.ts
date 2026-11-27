import { Type } from 'class-transformer';
import { IsInt, IsOptional, IsString, IsUUID, Max, MaxLength, Min } from 'class-validator';

export class FindTopicsQueryDto {
  @IsOptional()
  @IsUUID('all', { message: 'Некорректный categoryId' })
  categoryId?: string;

  @IsOptional()
  @IsString()
  @MaxLength(200)
  q?: string;

  @IsOptional()
  @Type(() => Number)
  @IsInt({ message: 'page должен быть числом' })
  @Min(1, { message: 'page начинается с 1' })
  page?: number;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(100)
  limit?: number;
}