import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import {
  DEFAULT_DARK_THEME,
  DEFAULT_LIGHT_THEME,
  SITE_THEME_KEYS,
  sanitizeCssColor,
} from '@portfolio/shared';
import { PrismaService } from '../../prisma/prisma.service';
import { CryptoService } from '../../common/crypto.service';
import { RevalidateService } from '../../common/revalidate.service';
import { sanitizeSvg } from '../../common/svg-sanitizer';
import { ReorderDto } from '../../common/dto/common.dto';
import { MediaService } from '../media/media.service';
import { NotificationService } from '../messages/notification.service';
import {
  BulkUpdateSectionsDto,
  BulkUpdateTranslationsDto,
  CreateContactDto,
  CreateExperienceDto,
  CreateProjectDto,
  CreateServiceDto,
  CreateTechnologyDto,
  UpdateContactDto,
  UpdateExperienceDto,
  UpdateProfileDto,
  UpdateProjectDto,
  UpdateServiceDto,
  UpdateSettingsDto,
  UpdateTechnologyDto,
  UpdateThemeDto,
} from './content.dto';

const SECRET_KEYS = [
  'TELEGRAM_BOT_TOKEN',
  'TELEGRAM_CHAT_ID',
  'SMTP_HOST',
  'SMTP_PORT',
  'SMTP_USER',
  'SMTP_PASS',
  'NOTIFICATION_EMAIL',
] as const;

@Injectable()
export class ContentService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly cryptoService: CryptoService,
    private readonly revalidateService: RevalidateService,
    private readonly mediaService: MediaService,
    private readonly notificationService: NotificationService,
  ) {}

  private toJson(val: unknown): Prisma.InputJsonValue {
    return val as Prisma.InputJsonValue;
  }

  // --- PROFILE ---
  async getProfile() {
    return this.prisma.profile.findUnique({ where: { id: 'main' } });
  }

  async updateProfile(dto: UpdateProfileDto) {
    const existing = await this.prisma.profile.findUnique({ where: { id: 'main' } });
    const data: Prisma.ProfileUpdateInput = {
      ...(dto.brandName !== undefined ? { brandName: dto.brandName } : {}),
      ...(dto.logoUrl !== undefined ? { logoUrl: dto.logoUrl } : {}),
      ...(dto.fullName !== undefined ? { fullName: dto.fullName } : {}),
      ...(dto.isAvailable !== undefined ? { isAvailable: dto.isAvailable } : {}),
      ...(dto.portraitUrl !== undefined ? { portraitUrl: dto.portraitUrl } : {}),
      ...(dto.cvUrl !== undefined ? { cvUrl: dto.cvUrl } : {}),
      ...(dto.role !== undefined ? { role: this.toJson(dto.role) } : {}),
      ...(dto.statusOpen !== undefined ? { statusOpen: this.toJson(dto.statusOpen) } : {}),
      ...(dto.statusBusy !== undefined ? { statusBusy: this.toJson(dto.statusBusy) } : {}),
      ...(dto.heroIntro !== undefined ? { heroIntro: this.toJson(dto.heroIntro) } : {}),
      ...(dto.heroHeading !== undefined ? { heroHeading: this.toJson(dto.heroHeading) } : {}),
      ...(dto.heroDescription !== undefined
        ? { heroDescription: this.toJson(dto.heroDescription) }
        : {}),
      ...(dto.vibeBadgeTitle !== undefined ? { vibeBadgeTitle: dto.vibeBadgeTitle } : {}),
      ...(dto.vibeBadgeDesc !== undefined ? { vibeBadgeDesc: this.toJson(dto.vibeBadgeDesc) } : {}),
    };

    const updated = await this.prisma.profile.update({
      where: { id: 'main' },
      data,
    });

    if (existing) {
      if (dto.portraitUrl !== undefined && existing.portraitUrl !== dto.portraitUrl) {
        void this.mediaService.deleteByUrlIfOrphan(existing.portraitUrl);
      }
      if (dto.logoUrl !== undefined && existing.logoUrl !== dto.logoUrl) {
        void this.mediaService.deleteByUrlIfOrphan(existing.logoUrl);
      }
      if (dto.cvUrl !== undefined && existing.cvUrl !== dto.cvUrl) {
        void this.mediaService.deleteByUrlIfOrphan(existing.cvUrl);
      }
    }

    await this.revalidateService.revalidatePortfolio();
    return updated;
  }

  // --- TECHNOLOGIES ---
  async listTechnologies() {
    return this.prisma.technology.findMany({ orderBy: { sortOrder: 'asc' } });
  }

  async createTechnology(dto: CreateTechnologyDto) {
    let iconValue = dto.iconValue;
    if (dto.iconType === 'svg') {
      try {
        iconValue = sanitizeSvg(dto.iconValue);
      } catch {
        throw new BadRequestException('Invalid or unsafe SVG markup');
      }
    }

    const created = await this.prisma.technology.create({
      data: {
        name: dto.name,
        iconType: dto.iconType,
        iconValue,
        category: dto.category ?? null,
        isVisible: dto.isVisible ?? true,
        sortOrder: dto.sortOrder ?? (await this.prisma.technology.count()),
      },
    });
    await this.revalidateService.revalidatePortfolio();
    return created;
  }

  async updateTechnology(id: string, dto: UpdateTechnologyDto) {
    const existing = await this.prisma.technology.findUnique({ where: { id } });
    if (!existing) throw new NotFoundException('Technology not found');

    const iconType = dto.iconType ?? existing.iconType;
    let iconValue = dto.iconValue;
    if (iconType === 'svg' && iconValue !== undefined) {
      try {
        iconValue = sanitizeSvg(iconValue);
      } catch {
        throw new BadRequestException('Invalid or unsafe SVG markup');
      }
    }

    const updated = await this.prisma.technology.update({
      where: { id },
      data: {
        ...(dto.name !== undefined ? { name: dto.name } : {}),
        ...(dto.iconType !== undefined ? { iconType: dto.iconType } : {}),
        ...(iconValue !== undefined ? { iconValue } : {}),
        ...(dto.category !== undefined ? { category: dto.category } : {}),
        ...(dto.isVisible !== undefined ? { isVisible: dto.isVisible } : {}),
        ...(dto.sortOrder !== undefined ? { sortOrder: dto.sortOrder } : {}),
      },
    });

    if (
      existing.iconType === 'image' &&
      dto.iconValue !== undefined &&
      existing.iconValue !== dto.iconValue
    ) {
      void this.mediaService.deleteByUrlIfOrphan(existing.iconValue);
    }

    await this.revalidateService.revalidatePortfolio();
    return updated;
  }

  async deleteTechnology(id: string) {
    const existing = await this.prisma.technology.findUnique({ where: { id } });
    if (!existing) throw new NotFoundException('Technology not found');
    await this.prisma.technology.delete({ where: { id } });
    if (existing.iconType === 'image') {
      void this.mediaService.deleteByUrlIfOrphan(existing.iconValue);
    }
    await this.revalidateService.revalidatePortfolio();
    return { ok: true, id };
  }

  async reorderTechnologies(dto: ReorderDto) {
    await this.prisma.$transaction(
      dto.items.map((item) =>
        this.prisma.technology.update({
          where: { id: item.id },
          data: { sortOrder: item.sortOrder },
        }),
      ),
    );
    await this.revalidateService.revalidatePortfolio();
    return { ok: true };
  }

  // --- EXPERIENCE ---
  async listExperience() {
    return this.prisma.experience.findMany({ orderBy: { sortOrder: 'asc' } });
  }

  async createExperience(dto: CreateExperienceDto) {
    const created = await this.prisma.experience.create({
      data: {
        company: dto.company,
        companyLogoUrl: dto.companyLogoUrl ?? null,
        role: this.toJson(dto.role),
        description: this.toJson(dto.description),
        startDate: dto.startDate,
        endDate: dto.isCurrent ? null : dto.endDate ?? null,
        isCurrent: dto.isCurrent ?? false,
        tags: dto.tags ?? [],
        isVisible: dto.isVisible ?? true,
        sortOrder: dto.sortOrder ?? (await this.prisma.experience.count()),
      },
    });
    await this.revalidateService.revalidatePortfolio();
    return created;
  }

  async updateExperience(id: string, dto: UpdateExperienceDto) {
    const existing = await this.prisma.experience.findUnique({ where: { id } });
    if (!existing) throw new NotFoundException('Experience not found');

    const updated = await this.prisma.experience.update({
      where: { id },
      data: {
        ...(dto.company !== undefined ? { company: dto.company } : {}),
        ...(dto.companyLogoUrl !== undefined ? { companyLogoUrl: dto.companyLogoUrl } : {}),
        ...(dto.role !== undefined ? { role: this.toJson(dto.role) } : {}),
        ...(dto.description !== undefined ? { description: this.toJson(dto.description) } : {}),
        ...(dto.startDate !== undefined ? { startDate: dto.startDate } : {}),
        ...(dto.endDate !== undefined ? { endDate: dto.endDate } : {}),
        ...(dto.isCurrent !== undefined ? { isCurrent: dto.isCurrent } : {}),
        ...(dto.tags !== undefined ? { tags: dto.tags } : {}),
        ...(dto.isVisible !== undefined ? { isVisible: dto.isVisible } : {}),
        ...(dto.sortOrder !== undefined ? { sortOrder: dto.sortOrder } : {}),
      },
    });

    if (dto.companyLogoUrl !== undefined && existing.companyLogoUrl !== dto.companyLogoUrl) {
      void this.mediaService.deleteByUrlIfOrphan(existing.companyLogoUrl);
    }

    await this.revalidateService.revalidatePortfolio();
    return updated;
  }

  async deleteExperience(id: string) {
    const existing = await this.prisma.experience.findUnique({ where: { id } });
    if (!existing) throw new NotFoundException('Experience not found');
    await this.prisma.experience.delete({ where: { id } });
    void this.mediaService.deleteByUrlIfOrphan(existing.companyLogoUrl);
    await this.revalidateService.revalidatePortfolio();
    return { ok: true, id };
  }

  async reorderExperience(dto: ReorderDto) {
    await this.prisma.$transaction(
      dto.items.map((item) =>
        this.prisma.experience.update({
          where: { id: item.id },
          data: { sortOrder: item.sortOrder },
        }),
      ),
    );
    await this.revalidateService.revalidatePortfolio();
    return { ok: true };
  }

  // --- PROJECTS ---
  async listProjects() {
    return this.prisma.project.findMany({ orderBy: { sortOrder: 'asc' } });
  }

  async createProject(dto: CreateProjectDto) {
    const created = await this.prisma.project.create({
      data: {
        slug: dto.slug.trim().toLowerCase(),
        title: this.toJson(dto.title),
        description: this.toJson(dto.description),
        imageUrl: dto.imageUrl ?? null,
        gradient: dto.gradient ?? null,
        tags: dto.tags ?? [],
        liveUrl: dto.liveUrl ?? null,
        githubUrl: dto.githubUrl ?? null,
        isFeatured: dto.isFeatured ?? false,
        isVisible: dto.isVisible ?? true,
        sortOrder: dto.sortOrder ?? (await this.prisma.project.count()),
      },
    });
    await this.revalidateService.revalidatePortfolio();
    return created;
  }

  async updateProject(id: string, dto: UpdateProjectDto) {
    const existing = await this.prisma.project.findUnique({ where: { id } });
    if (!existing) throw new NotFoundException('Project not found');

    const updated = await this.prisma.project.update({
      where: { id },
      data: {
        ...(dto.slug !== undefined ? { slug: dto.slug.trim().toLowerCase() } : {}),
        ...(dto.title !== undefined ? { title: this.toJson(dto.title) } : {}),
        ...(dto.description !== undefined ? { description: this.toJson(dto.description) } : {}),
        ...(dto.imageUrl !== undefined ? { imageUrl: dto.imageUrl } : {}),
        ...(dto.gradient !== undefined ? { gradient: dto.gradient } : {}),
        ...(dto.tags !== undefined ? { tags: dto.tags } : {}),
        ...(dto.liveUrl !== undefined ? { liveUrl: dto.liveUrl } : {}),
        ...(dto.githubUrl !== undefined ? { githubUrl: dto.githubUrl } : {}),
        ...(dto.isFeatured !== undefined ? { isFeatured: dto.isFeatured } : {}),
        ...(dto.isVisible !== undefined ? { isVisible: dto.isVisible } : {}),
        ...(dto.sortOrder !== undefined ? { sortOrder: dto.sortOrder } : {}),
      },
    });

    if (dto.imageUrl !== undefined && existing.imageUrl !== dto.imageUrl) {
      void this.mediaService.deleteByUrlIfOrphan(existing.imageUrl);
    }

    await this.revalidateService.revalidatePortfolio();
    return updated;
  }

  async deleteProject(id: string) {
    const existing = await this.prisma.project.findUnique({ where: { id } });
    if (!existing) throw new NotFoundException('Project not found');
    await this.prisma.project.delete({ where: { id } });
    void this.mediaService.deleteByUrlIfOrphan(existing.imageUrl);
    await this.revalidateService.revalidatePortfolio();
    return { ok: true, id };
  }

  async reorderProjects(dto: ReorderDto) {
    await this.prisma.$transaction(
      dto.items.map((item) =>
        this.prisma.project.update({
          where: { id: item.id },
          data: { sortOrder: item.sortOrder },
        }),
      ),
    );
    await this.revalidateService.revalidatePortfolio();
    return { ok: true };
  }

  // --- SERVICES ---
  async listServices() {
    return this.prisma.service.findMany({ orderBy: { sortOrder: 'asc' } });
  }

  async createService(dto: CreateServiceDto) {
    const created = await this.prisma.service.create({
      data: {
        icon: dto.icon,
        badge: dto.badge ?? null,
        title: this.toJson(dto.title),
        description: this.toJson(dto.description),
        isVisible: dto.isVisible ?? true,
        sortOrder: dto.sortOrder ?? (await this.prisma.service.count()),
      },
    });
    await this.revalidateService.revalidatePortfolio();
    return created;
  }

  async updateService(id: string, dto: UpdateServiceDto) {
    const existing = await this.prisma.service.findUnique({ where: { id } });
    if (!existing) throw new NotFoundException('Service not found');

    const updated = await this.prisma.service.update({
      where: { id },
      data: {
        ...(dto.icon !== undefined ? { icon: dto.icon } : {}),
        ...(dto.badge !== undefined ? { badge: dto.badge } : {}),
        ...(dto.title !== undefined ? { title: this.toJson(dto.title) } : {}),
        ...(dto.description !== undefined ? { description: this.toJson(dto.description) } : {}),
        ...(dto.isVisible !== undefined ? { isVisible: dto.isVisible } : {}),
        ...(dto.sortOrder !== undefined ? { sortOrder: dto.sortOrder } : {}),
      },
    });
    await this.revalidateService.revalidatePortfolio();
    return updated;
  }

  async deleteService(id: string) {
    const existing = await this.prisma.service.findUnique({ where: { id } });
    if (!existing) throw new NotFoundException('Service not found');
    await this.prisma.service.delete({ where: { id } });
    await this.revalidateService.revalidatePortfolio();
    return { ok: true, id };
  }

  async reorderServices(dto: ReorderDto) {
    await this.prisma.$transaction(
      dto.items.map((item) =>
        this.prisma.service.update({
          where: { id: item.id },
          data: { sortOrder: item.sortOrder },
        }),
      ),
    );
    await this.revalidateService.revalidatePortfolio();
    return { ok: true };
  }

  // --- CONTACTS ---
  async listContacts() {
    return this.prisma.contactChannel.findMany({ orderBy: { sortOrder: 'asc' } });
  }

  async createContact(dto: CreateContactDto) {
    const created = await this.prisma.contactChannel.create({
      data: {
        type: dto.type,
        label: dto.label,
        url: dto.url,
        icon: dto.icon ?? 'link',
        showInContact: dto.showInContact ?? true,
        showInFooter: dto.showInFooter ?? true,
        isVisible: dto.isVisible ?? true,
        sortOrder: dto.sortOrder ?? (await this.prisma.contactChannel.count()),
      },
    });
    await this.revalidateService.revalidatePortfolio();
    return created;
  }

  async updateContact(id: string, dto: UpdateContactDto) {
    const existing = await this.prisma.contactChannel.findUnique({ where: { id } });
    if (!existing) throw new NotFoundException('Contact not found');
    const updated = await this.prisma.contactChannel.update({
      where: { id },
      data: dto,
    });
    await this.revalidateService.revalidatePortfolio();
    return updated;
  }

  async deleteContact(id: string) {
    const existing = await this.prisma.contactChannel.findUnique({ where: { id } });
    if (!existing) throw new NotFoundException('Contact not found');
    await this.prisma.contactChannel.delete({ where: { id } });
    await this.revalidateService.revalidatePortfolio();
    return { ok: true, id };
  }

  async reorderContacts(dto: ReorderDto) {
    await this.prisma.$transaction(
      dto.items.map((item) =>
        this.prisma.contactChannel.update({
          where: { id: item.id },
          data: { sortOrder: item.sortOrder },
        }),
      ),
    );
    await this.revalidateService.revalidatePortfolio();
    return { ok: true };
  }

  // --- TRANSLATIONS ---
  async listTranslations() {
    return this.prisma.uiTranslation.findMany({ orderBy: [{ group: 'asc' }, { key: 'asc' }] });
  }

  async bulkUpdateTranslations(dto: BulkUpdateTranslationsDto) {
    await this.prisma.$transaction(
      dto.items.map((item) =>
        this.prisma.uiTranslation.upsert({
          where: { key: item.key },
          update: { value: this.toJson(item.value), ...(item.group ? { group: item.group } : {}) },
          create: { key: item.key, group: item.group || 'general', value: this.toJson(item.value) },
        }),
      ),
    );
    await this.revalidateService.revalidatePortfolio();
    return this.listTranslations();
  }

  // --- SECTIONS ---
  async listSections() {
    return this.prisma.sectionConfig.findMany({ orderBy: { sortOrder: 'asc' } });
  }

  async bulkUpdateSections(dto: BulkUpdateSectionsDto) {
    await this.prisma.$transaction(
      dto.items.map((item) =>
        this.prisma.sectionConfig.upsert({
          where: { key: item.key },
          update: { isVisible: item.isVisible, sortOrder: item.sortOrder },
          create: { key: item.key, isVisible: item.isVisible, sortOrder: item.sortOrder },
        }),
      ),
    );
    await this.revalidateService.revalidatePortfolio();
    return this.listSections();
  }

  // --- THEME ---
  async listThemes() {
    return this.prisma.themeConfig.findMany();
  }

  async updateTheme(dto: UpdateThemeDto) {
    const defaults = dto.mode === 'dark' ? DEFAULT_DARK_THEME : DEFAULT_LIGHT_THEME;
    const sanitized: Record<string, string> = {};
    for (const key of SITE_THEME_KEYS) {
      sanitized[key] = sanitizeCssColor(dto.variables[key], defaults[key]);
    }

    const updated = await this.prisma.themeConfig.upsert({
      where: { mode: dto.mode },
      update: { variables: sanitized },
      create: { mode: dto.mode, variables: sanitized },
    });
    await this.revalidateService.revalidatePortfolio();
    return updated;
  }

  async resetThemes() {
    await this.prisma.$transaction([
      this.prisma.themeConfig.upsert({
        where: { mode: 'light' },
        update: { variables: DEFAULT_LIGHT_THEME as unknown as Prisma.InputJsonValue },
        create: { mode: 'light', variables: DEFAULT_LIGHT_THEME as unknown as Prisma.InputJsonValue },
      }),
      this.prisma.themeConfig.upsert({
        where: { mode: 'dark' },
        update: { variables: DEFAULT_DARK_THEME as unknown as Prisma.InputJsonValue },
        create: { mode: 'dark', variables: DEFAULT_DARK_THEME as unknown as Prisma.InputJsonValue },
      }),
    ]);
    await this.revalidateService.revalidatePortfolio();
    return this.listThemes();
  }

  // --- SETTINGS + ENCRYPTED INTEGRATION SECRETS ---
  async getAdminSettings() {
    const [settings, secrets] = await Promise.all([
      this.prisma.siteSettings.findUnique({ where: { id: 'main' } }),
      this.prisma.integrationSecret.findMany(),
    ]);

    const secretMap = new Map(secrets.map((s) => [s.key, s.encryptedValue]));
    const integrations: Record<string, { isConfigured: boolean; masked: string | null }> = {};

    for (const key of SECRET_KEYS) {
      const enc = secretMap.get(key);
      if (enc) {
        let masked: string | null = '****';
        try {
          masked = this.cryptoService.mask(this.cryptoService.decrypt(enc));
        } catch {
          masked = '****';
        }
        integrations[key] = { isConfigured: true, masked };
      } else {
        integrations[key] = { isConfigured: false, masked: null };
      }
    }

    return { settings, integrations };
  }

  async updateAdminSettings(dto: UpdateSettingsDto) {
    const existing = await this.prisma.siteSettings.findUnique({ where: { id: 'main' } });

    await this.prisma.siteSettings.update({
      where: { id: 'main' },
      data: {
        ...(dto.seoTitle !== undefined ? { seoTitle: this.toJson(dto.seoTitle) } : {}),
        ...(dto.seoDescription !== undefined
          ? { seoDescription: this.toJson(dto.seoDescription) }
          : {}),
        ...(dto.ogImageUrl !== undefined ? { ogImageUrl: dto.ogImageUrl } : {}),
        ...(dto.faviconUrl !== undefined ? { faviconUrl: dto.faviconUrl } : {}),
        ...(dto.footerYear !== undefined ? { footerYear: dto.footerYear } : {}),
        ...(dto.footerEdition !== undefined ? { footerEdition: dto.footerEdition } : {}),
        ...(dto.techSliderSpeed !== undefined ? { techSliderSpeed: dto.techSliderSpeed } : {}),
      },
    });

    const secretPairs: Array<[string, string | undefined]> = [
      ['TELEGRAM_BOT_TOKEN', dto.telegramBotToken],
      ['TELEGRAM_CHAT_ID', dto.telegramChatId],
      ['SMTP_HOST', dto.smtpHost],
      ['SMTP_PORT', dto.smtpPort],
      ['SMTP_USER', dto.smtpUser],
      ['SMTP_PASS', dto.smtpPass],
      ['NOTIFICATION_EMAIL', dto.notificationEmail],
    ];

    for (const [key, value] of secretPairs) {
      if (typeof value === 'string' && value.trim().length > 0) {
        const encryptedValue = this.cryptoService.encrypt(value.trim());
        await this.prisma.integrationSecret.upsert({
          where: { key },
          update: { encryptedValue },
          create: { key, encryptedValue },
        });
      }
    }

    if (existing) {
      if (dto.ogImageUrl !== undefined && existing.ogImageUrl !== dto.ogImageUrl) {
        void this.mediaService.deleteByUrlIfOrphan(existing.ogImageUrl);
      }
      if (dto.faviconUrl !== undefined && existing.faviconUrl !== dto.faviconUrl) {
        void this.mediaService.deleteByUrlIfOrphan(existing.faviconUrl);
      }
    }

    await this.revalidateService.revalidatePortfolio();
    return this.getAdminSettings();
  }

  async testNotifications() {
    return this.notificationService.dispatchAll({
      name: 'Admin Panel Test',
      contact: 'system@mirsaidbek.uz',
      subject: 'Test Notification',
      body: 'Bu Admin paneldan yuborilgan test xabarnomasi.',
    });
  }
}
