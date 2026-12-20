import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';

@Injectable()
export class RevalidateService {
  private readonly logger = new Logger(RevalidateService.name);

  constructor(private readonly configService: ConfigService) {}

  async revalidatePortfolio(): Promise<boolean> {
    const url = this.configService.get<string>('REVALIDATE_URL');
    const secret = this.configService.get<string>('REVALIDATE_SECRET');
    if (!url || !secret) return false;

    try {
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), 5000);
      const res = await fetch(url, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-revalidate-secret': secret,
        },
        body: JSON.stringify({ tag: 'portfolio' }),
        signal: controller.signal,
      });
      clearTimeout(timer);
      return res.ok;
    } catch (err) {
      this.logger.warn(`ISR revalidate skipped/failed: ${(err as Error).message}`);
      return false;
    }
  }
}
