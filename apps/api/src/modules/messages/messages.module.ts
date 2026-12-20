import { Module } from '@nestjs/common';
import { AdminMessagesController, PublicMessagesController } from './messages.controller';
import { MessagesService } from './messages.service';
import { NotificationService } from './notification.service';

@Module({
  controllers: [PublicMessagesController, AdminMessagesController],
  providers: [MessagesService, NotificationService],
  exports: [NotificationService],
})
export class MessagesModule {}
