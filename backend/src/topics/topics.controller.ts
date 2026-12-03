import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  ParseUUIDPipe,
  Patch,
  Post,
  Query,
  UploadedFile,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { TopicsService } from './topics.service';
import { CreateTopicDto } from './dto/create-topic.dto';
import { UpdateTopicDto } from './dto/update-topic.dto';
import { FindTopicsQueryDto } from './dto/find-topics-query.dto';
import { TopicResponseDto } from './dto/topic-response.dto';
import { TopicListResponseDto } from './dto/topic-list-response.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { CurrentUser } from '../auth/decorators/current-user.decorator';
import { User } from '../users/entity/user.entity';
import { imageUploadOptions } from '../uploads/image-upload.config';

@Controller('topics')
export class TopicsController {
  constructor(private readonly topicsService: TopicsService) {}

  @Get()
  async findAll(@Query() query: FindTopicsQueryDto): Promise<TopicListResponseDto> {
    return this.topicsService.findAll(query);
  }

  @Get(':id')
  async findById(@Param('id', ParseUUIDPipe) id: string): Promise<TopicResponseDto> {
    return this.topicsService.findById(id);
  }

  @Post()
  @UseGuards(JwtAuthGuard)
  @UseInterceptors(FileInterceptor('image', imageUploadOptions))
  async create(
    @CurrentUser() user: User,
    @Body() dto: CreateTopicDto,
    @UploadedFile() file?: Express.Multer.File,
  ): Promise<TopicResponseDto> {
    const imageUrl = file ? `/uploads/${file.filename}` : null;
    return this.topicsService.create(dto, user, imageUrl);
  }

  @Patch(':id')
  @UseGuards(JwtAuthGuard)
  async update(
    @Param('id', ParseUUIDPipe) id: string,
    @CurrentUser() user: User,
    @Body() dto: UpdateTopicDto,
  ): Promise<TopicResponseDto> {
    return this.topicsService.update(id, dto, user);
  }

  @Delete(':id')
  @UseGuards(JwtAuthGuard)
  @HttpCode(HttpStatus.NO_CONTENT)
  async remove(
    @Param('id', ParseUUIDPipe) id: string,
    @CurrentUser() user: User,
  ): Promise<void> {
    await this.topicsService.remove(id, user);
  }
}