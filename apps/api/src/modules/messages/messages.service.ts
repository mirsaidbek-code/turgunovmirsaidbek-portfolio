import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { MessageStatus } from '@prisma/client';
import { PrismaService } from '../../prisma/prisma.service';
import { CreateMessageDto } from './messages.dto';
import { NotificationService } from './notification.service';

@Injectable()
export class MessagesService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly notificationService: NotificationService,
  ) {}

  async createPublicMessage(dto: CreateMessageDto, ipAddress?: string) {
    // Honeypot anti-spam trap
    if (dto.website && dto.website.trim().length > 0) {
      throw new BadRequestException('Spam detected');
    }

    const message = await this.prisma.message.create({
      data: {
        name: dto.name.trim(),
        contact: dto.contact.trim(),
        subject: dto.subject?.trim() || null,
        body: dto.body.trim(),
        ipAddress: ipAddress || null,
      },
    });

    // Non-blocking background dispatch so user gets 201 Created immediately
    void this.dispatchAndRecord(message.id, {
      name: message.name,
      contact: message.contact,
      subject: message.subject,
      body: message.body,
    });

    return {
      id: message.id,
      status: message.status,
      createdAt: message.createdAt,
    };
  }

  private async dispatchAndRecord(
    messageId: string,
    payload: { name: string; contact: string; subject: string | null; body: string },
  ) {
    const result = await this.notificationService.dispatchAll(payload);
    await this.prisma.message.update({
      where: { id: messageId },
      data: {
        telegramSent: result.telegramSent,
        emailSent: result.emailSent,
        notificationError: result.notificationError,
      },
    });
    return result;
  }

  async list(status?: MessageStatus, q?: string) {
    return this.prisma.message.findMany({
      where: {
        ...(status ? { status } : {}),
        ...(q
          ? {
              OR: [
                { name: { contains: q, mode: 'insensitive' } },
                { contact: { contains: q, mode: 'insensitive' } },
                { subject: { contains: q, mode: 'insensitive' } },
                { body: { contains: q, mode: 'insensitive' } },
              ],
            }
          : {}),
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  async updateStatus(id: string, status: MessageStatus) {
    const existing = await this.prisma.message.findUnique({ where: { id } });
    if (!existing) throw new NotFoundException('Message not found');
    return this.prisma.message.update({
      where: { id },
      data: { status },
    });
  }

  async remove(id: string) {
    const existing = await this.prisma.message.findUnique({ where: { id } });
    if (!existing) throw new NotFoundException('Message not found');
    await this.prisma.message.delete({ where: { id } });
    return { ok: true, id };
  }

  async retryNotifications(id: string) {
    const msg = await this.prisma.message.findUnique({ where: { id } });
    if (!msg) throw new NotFoundException('Message not found');

    const result = await this.dispatchAndRecord(msg.id, {
      name: msg.name,
      contact: msg.contact,
      subject: msg.subject,
      body: msg.body,
    });

    return {
      id: msg.id,
      ...result,
    };
  }
}
