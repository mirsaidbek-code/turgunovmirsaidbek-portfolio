import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  Patch,
  Post,
  Query,
  Req,
  UseGuards,
} from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { Throttle } from '@nestjs/throttler';
import { MessageStatus } from '@prisma/client';
import type { Request } from 'express';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { CreateMessageDto, UpdateMessageStatusDto } from './messages.dto';
import { MessagesService } from './messages.service';

@ApiTags('Public Messages')
@Controller('public/messages')
export class PublicMessagesController {
  constructor(private readonly messagesService: MessagesService) {}

  @Post()
  @HttpCode(HttpStatus.CREATED)
  @Throttle({ default: { limit: 3, ttl: 60000 } })
  create(@Body() dto: CreateMessageDto, @Req() req: Request) {
    const ip =
      (req.headers['x-forwarded-for'] as string)?.split(',')[0]?.trim() ||
      req.ip ||
      undefined;
    return this.messagesService.createPublicMessage(dto, ip);
  }
}

@ApiTags('Admin Messages')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('admin/messages')
export class AdminMessagesController {
  constructor(private readonly messagesService: MessagesService) {}

  @Get()
  list(@Query('status') status?: MessageStatus, @Query('q') q?: string) {
    return this.messagesService.list(status, q);
  }

  @Patch(':id')
  updateStatus(@Param('id') id: string, @Body() dto: UpdateMessageStatusDto) {
    return this.messagesService.updateStatus(id, dto.status);
  }

  @Post(':id/retry')
  retry(@Param('id') id: string) {
    return this.messagesService.retryNotifications(id);
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.messagesService.remove(id);
  }
}
