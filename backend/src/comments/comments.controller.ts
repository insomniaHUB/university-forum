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
  UploadedFile,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { CommentsService } from './comments.service';
import { CreateCommentDto } from './dto/create-comment.dto';
import { UpdateCommentDto } from './dto/update-comment.dto';
import { CommentResponseDto } from './dto/comment-response.dto';
import { imageUploadOptions } from '../uploads/image-upload.config';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { CurrentUser } from '../auth/decorators/current-user.decorator';
import { User } from '../users/entity/user.entity';

@Controller()
export class CommentsController {
  constructor(private readonly commentsService: CommentsService) {}

  @Get('topics/:topicId/comments')
  async findByTopic(
    @Param('topicId', ParseUUIDPipe) topicId: string,
  ): Promise<CommentResponseDto[]> {
    return this.commentsService.findByTopic(topicId);
  }

  @Post('topics/:topicId/comments')
  @UseGuards(JwtAuthGuard)
  @UseInterceptors(FileInterceptor('image', imageUploadOptions))
  async create(
    @Param('topicId', ParseUUIDPipe) topicId: string,
    @CurrentUser() user: User,
    @Body() dto: CreateCommentDto,
    @UploadedFile() file?: Express.Multer.File,
  ): Promise<CommentResponseDto> {
    const imageUrl = file ? `/uploads/${file.filename}` : null;
    return this.commentsService.create(topicId, dto, user, imageUrl);
  }

  @Patch('comments/:id')
  @UseGuards(JwtAuthGuard)
  async update(
    @Param('id', ParseUUIDPipe) id: string,
    @CurrentUser() user: User,
    @Body() dto: UpdateCommentDto,
  ): Promise<CommentResponseDto> {
    return this.commentsService.update(id, dto, user);
  }

  @Delete('comments/:id')
  @UseGuards(JwtAuthGuard)
  @HttpCode(HttpStatus.NO_CONTENT)
  async remove(
    @Param('id', ParseUUIDPipe) id: string,
    @CurrentUser() user: User,
  ): Promise<void> {
    await this.commentsService.remove(id, user);
  }
}