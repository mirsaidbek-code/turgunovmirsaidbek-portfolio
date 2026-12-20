import { Module } from '@nestjs/common';
import { MessagesModule } from '../messages/messages.module';
import {
  AdminCmsController,
  AdminContactsController,
  AdminExperienceController,
  AdminProfileController,
  AdminProjectsController,
  AdminServicesController,
  AdminTechnologiesController,
} from './content.controllers';
import { ContentService } from './content.service';

@Module({
  imports: [MessagesModule],
  controllers: [
    AdminProfileController,
    AdminTechnologiesController,
    AdminExperienceController,
    AdminProjectsController,
    AdminServicesController,
    AdminContactsController,
    AdminCmsController,
  ],
  providers: [ContentService],
})
export class ContentModule {}
