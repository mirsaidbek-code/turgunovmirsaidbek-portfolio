import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import * as nodemailer from 'nodemailer';
import { PrismaService } from '../../prisma/prisma.service';
import { CryptoService } from '../../common/crypto.service';

export interface NotificationPayload {
  name: string;
  contact: string;
  subject?: string | null;
  body: string;
}

@Injectable()
export class NotificationService {
  private readonly logger = new Logger(NotificationService.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly cryptoService: CryptoService,
    private readonly configService: ConfigService,
  ) {}

  private async getDecryptedSecret(key: string, envFallback?: string): Promise<string | null> {
    const row = await this.prisma.integrationSecret.findUnique({ where: { key } });
    if (row?.encryptedValue) {
      try {
        return this.cryptoService.decrypt(row.encryptedValue);
      } catch {
        this.logger.error(`Failed to decrypt secret: ${key}`);
      }
    }
    return envFallback ? this.configService.get<string>(envFallback) || null : null;
  }

  async sendTelegram(payload: NotificationPayload): Promise<void> {
    const token = await this.getDecryptedSecret('TELEGRAM_BOT_TOKEN');
    const chatId = await this.getDecryptedSecret('TELEGRAM_CHAT_ID');

    if (!token || !chatId) {
      throw new Error('Telegram Bot is not configured');
    }

    const text = [
      '📩 <b>Yangi Portfolio Murojaati</b>',
      '',
      `👤 <b>Ism:</b> ${this.escapeHtml(payload.name)}`,
      `📞 <b>Aloqa:</b> ${this.escapeHtml(payload.contact)}`,
      payload.subject ? `📌 <b>Mavzu:</b> ${this.escapeHtml(payload.subject)}` : '',
      `💬 <b>Xabar:</b>\n${this.escapeHtml(payload.body)}`,
    ]
      .filter(Boolean)
      .join('\n');

    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 8000);
    try {
      const res = await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          chat_id: chatId,
          text,
          parse_mode: 'HTML',
        }),
        signal: controller.signal,
      });
      if (!res.ok) {
        const errBody = await res.text();
        throw new Error(`Telegram API ${res.status}: ${errBody}`);
      }
    } finally {
      clearTimeout(timer);
    }
  }

  async sendEmail(payload: NotificationPayload): Promise<void> {
    const host = await this.getDecryptedSecret('SMTP_HOST', 'SMTP_HOST');
    const portStr = (await this.getDecryptedSecret('SMTP_PORT', 'SMTP_PORT')) || '587';
    const user = await this.getDecryptedSecret('SMTP_USER', 'SMTP_USER');
    const pass = await this.getDecryptedSecret('SMTP_PASS', 'SMTP_PASS');
    const toEmail = await this.getDecryptedSecret('NOTIFICATION_EMAIL', 'SMTP_FROM');

    if (!host || !user || !pass || !toEmail) {
      throw new Error('Email SMTP is not configured');
    }

    const port = Number(portStr) || 587;
    const transporter = nodemailer.createTransport({
      host,
      port,
      secure: port === 465,
      auth: { user, pass },
      connectionTimeout: 8000,
    });

    await transporter.sendMail({
      from: user,
      to: toEmail,
      subject: `[Portfolio] ${payload.subject || 'Yangi murojaat'} — ${payload.name}`,
      text: `Ism: ${payload.name}\nAloqa: ${payload.contact}\nMavzu: ${payload.subject || '-'}\n\nXabar:\n${payload.body}`,
    });
  }

  async dispatchAll(payload: NotificationPayload) {
    const [tgRes, emailRes] = await Promise.allSettled([
      this.sendTelegram(payload),
      this.sendEmail(payload),
    ]);

    const errors: string[] = [];
    const telegramSent = tgRes.status === 'fulfilled';
    const emailSent = emailRes.status === 'fulfilled';

    if (tgRes.status === 'rejected') {
      errors.push(`Telegram: ${(tgRes.reason as Error)?.message || 'failed'}`);
    }
    if (emailRes.status === 'rejected') {
      errors.push(`Email: ${(emailRes.reason as Error)?.message || 'failed'}`);
    }

    return {
      telegramSent,
      emailSent,
      notificationError: errors.length > 0 ? errors.join(' | ') : null,
    };
  }

  private escapeHtml(str: string): string {
    return str
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;');
  }
}
