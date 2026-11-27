import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Topic } from './entity/topic.entity';
import { TopicsController } from './topics.controller';
import { TopicsService } from './topics.service';
import { TopicsRepository } from './topics.repository';
import { CategoriesModule } from '../categories/categories.module';
import { AuthModule } from '../auth/auth.module';

@Module({
  imports: [TypeOrmModule.forFeature([Topic]), CategoriesModule, AuthModule],
  controllers: [TopicsController],
  providers: [TopicsService, TopicsRepository],
  // Пригодится модулю comments
  exports: [TopicsService, TopicsRepository],
})
export class TopicsModule {}