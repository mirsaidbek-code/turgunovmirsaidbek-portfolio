import { Module } from '@nestjs/common';
import { AdminAnalyticsController, PublicController } from './public.controller';
import { PublicService } from './public.service';

@Module({
  controllers: [PublicController, AdminAnalyticsController],
  providers: [PublicService],
})
export class PublicModule {}
