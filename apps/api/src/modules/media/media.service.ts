import {
  BadRequestException,
  Injectable,
  InternalServerErrorException,
  Logger,
  NotFoundException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { createClient, SupabaseClient } from '@supabase/supabase-js';
import * as crypto from 'crypto';
import sharp from 'sharp';
import { PrismaService } from '../../prisma/prisma.service';
import { sanitizeSvg } from '../../common/svg-sanitizer';

const ALLOWED_IMAGE_TYPES = new Set([
  'image/jpeg',
  'image/png',
  'image/webp',
  'image/avif',
  'image/gif',
]);
const ALLOWED_MIME_TYPES = new Set([
  ...ALLOWED_IMAGE_TYPES,
  'image/svg+xml',
  'application/pdf',
]);
const MAX_FILE_SIZE = 10 * 1024 * 1024; // 10 MB

@Injectable()
export class MediaService {
  private readonly logger = new Logger(MediaService.name);
  private supabase: SupabaseClient | null = null;
  private readonly bucket: string;

  constructor(
    private readonly prisma: PrismaService,
    private readonly configService: ConfigService,
  ) {
    const url = this.configService.get<string>('SUPABASE_URL');
    const key = this.configService.get<string>('SUPABASE_SERVICE_ROLE_KEY');
    this.bucket = this.configService.get<string>('SUPABASE_STORAGE_BUCKET') || 'portfolio-media';

    if (url && key) {
      this.supabase = createClient(url, key, {
        auth: { persistSession: false, autoRefreshToken: false },
      });
    }
  }

  private ensureSupabase(): SupabaseClient {
    if (!this.supabase) {
      throw new InternalServerErrorException(
        'Supabase Storage is not configured (missing SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY)',
      );
    }
    return this.supabase;
  }

  async list() {
    return this.prisma.mediaAsset.findMany({
      orderBy: { createdAt: 'desc' },
    });
  }

  async upload(file: Express.Multer.File) {
    if (!file) {
      throw new BadRequestException('File is required');
    }
    if (!ALLOWED_MIME_TYPES.has(file.mimetype)) {
      throw new BadRequestException(`Unsupported file type: ${file.mimetype}`);
    }
    if (file.size > MAX_FILE_SIZE) {
      throw new BadRequestException('File exceeds maximum size of 10MB');
    }

    let uploadBuffer = file.buffer;
    let finalMime = file.mimetype;
    let ext = 'bin';
    let width: number | null = null;
    let height: number | null = null;

    if (ALLOWED_IMAGE_TYPES.has(file.mimetype)) {
      // Automatically optimize & convert raster images to WebP via sharp
      const processed = await sharp(file.buffer)
        .rotate()
        .resize({ width: 1920, withoutEnlargement: true })
        .webp({ quality: 82 })
        .toBuffer({ resolveWithObject: true });

      uploadBuffer = processed.data;
      finalMime = 'image/webp';
      ext = 'webp';
      width = processed.info.width;
      height = processed.info.height;
    } else if (file.mimetype === 'image/svg+xml') {
      // Sanitize custom SVG to prevent Stored XSS
      let cleanSvg: string;
      try {
        cleanSvg = sanitizeSvg(file.buffer.toString('utf8'));
      } catch {
        throw new BadRequestException('Invalid or unsafe SVG file');
      }
      uploadBuffer = Buffer.from(cleanSvg, 'utf8');
      finalMime = 'image/svg+xml';
      ext = 'svg';
    } else if (file.mimetype === 'application/pdf') {
      ext = 'pdf';
    }

    const uniqueName = `${Date.now()}-${crypto.randomBytes(6).toString('hex')}.${ext}`;
    const storagePath = `uploads/${uniqueName}`;
    const client = this.ensureSupabase();

    const { error } = await client.storage.from(this.bucket).upload(storagePath, uploadBuffer, {
      contentType: finalMime,
      upsert: false,
    });

    if (error) {
      this.logger.error(`Supabase upload failed: ${error.message}`);
      throw new InternalServerErrorException('Failed to upload file to Supabase Storage');
    }

    const { data: publicUrlData } = client.storage.from(this.bucket).getPublicUrl(storagePath);

    return this.prisma.mediaAsset.create({
      data: {
        fileName: file.originalname,
        storagePath,
        url: publicUrlData.publicUrl,
        mimeType: finalMime,
        sizeBytes: uploadBuffer.length,
        width,
        height,
      },
    });
  }

  async deleteById(id: string) {
    const asset = await this.prisma.mediaAsset.findUnique({ where: { id } });
    if (!asset) {
      throw new NotFoundException('Media asset not found');
    }

    if (this.supabase) {
      const { error } = await this.supabase.storage.from(this.bucket).remove([asset.storagePath]);
      if (error) {
        this.logger.warn(`Failed to delete from Supabase Storage: ${error.message}`);
      }
    }

    await this.prisma.mediaAsset.delete({ where: { id } });
    return { ok: true, id };
  }

  async deleteByUrlIfOrphan(oldUrl: string | null | undefined) {
    if (!oldUrl) return;
    const usedUrls = await this.getReferencedUrls();
    if (usedUrls.has(oldUrl)) return;

    const asset = await this.prisma.mediaAsset.findFirst({ where: { url: oldUrl } });
    if (asset) {
      await this.deleteById(asset.id);
    }
  }

  private async getReferencedUrls(): Promise<Set<string>> {
    const [profiles, projects, experiences, techs, settings] = await Promise.all([
      this.prisma.profile.findMany({ select: { logoUrl: true, portraitUrl: true, cvUrl: true } }),
      this.prisma.project.findMany({ select: { imageUrl: true } }),
      this.prisma.experience.findMany({ select: { companyLogoUrl: true } }),
      this.prisma.technology.findMany({ where: { iconType: 'image' }, select: { iconValue: true } }),
      this.prisma.siteSettings.findMany({ select: { ogImageUrl: true, faviconUrl: true } }),
    ]);

    const urls = new Set<string>();
    for (const p of profiles) {
      if (p.logoUrl) urls.add(p.logoUrl);
      if (p.portraitUrl) urls.add(p.portraitUrl);
      if (p.cvUrl) urls.add(p.cvUrl);
    }
    for (const pr of projects) if (pr.imageUrl) urls.add(pr.imageUrl);
    for (const ex of experiences) if (ex.companyLogoUrl) urls.add(ex.companyLogoUrl);
    for (const t of techs) if (t.iconValue) urls.add(t.iconValue);
    for (const s of settings) {
      if (s.ogImageUrl) urls.add(s.ogImageUrl);
      if (s.faviconUrl) urls.add(s.faviconUrl);
    }
    return urls;
  }

  async cleanupOrphans() {
    const [assets, usedUrls] = await Promise.all([
      this.prisma.mediaAsset.findMany(),
      this.getReferencedUrls(),
    ]);

    const orphans = assets.filter((a) => !usedUrls.has(a.url));
    if (orphans.length === 0) {
      return { deletedCount: 0, deletedIds: [] };
    }

    if (this.supabase) {
      const paths = orphans.map((o) => o.storagePath);
      const { error } = await this.supabase.storage.from(this.bucket).remove(paths);
      if (error) {
        this.logger.warn(`Failed to batch delete orphans from Supabase: ${error.message}`);
      }
    }

    const ids = orphans.map((o) => o.id);
    await this.prisma.mediaAsset.deleteMany({ where: { id: { in: ids } } });
    return { deletedCount: ids.length, deletedIds: ids };
  }
}
