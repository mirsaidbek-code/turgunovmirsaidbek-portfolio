import { Injectable } from '@nestjs/common';
import { DEFAULT_DARK_THEME, DEFAULT_LIGHT_THEME } from '@portfolio/shared';
import { PrismaService } from '../../prisma/prisma.service';
import { isBotUserAgent } from '../../common/bot-detector';

export type AnalyticsEventType = 'PAGE_VIEW' | 'PROJECT_CLICK' | 'CV_DOWNLOAD';

@Injectable()
export class PublicService {
  constructor(private readonly prisma: PrismaService) {}

  async getPortfolio() {
    const [
      profile,
      technologies,
      experiences,
      projects,
      services,
      contacts,
      translationRows,
      sections,
      themeRows,
      settings,
    ] = await Promise.all([
      this.prisma.profile.findUnique({ where: { id: 'main' } }),
      this.prisma.technology.findMany({
        where: { isVisible: true },
        orderBy: { sortOrder: 'asc' },
      }),
      this.prisma.experience.findMany({
        where: { isVisible: true },
        orderBy: { sortOrder: 'asc' },
      }),
      this.prisma.project.findMany({
        where: { isVisible: true },
        orderBy: { sortOrder: 'asc' },
      }),
      this.prisma.service.findMany({
        where: { isVisible: true },
        orderBy: { sortOrder: 'asc' },
      }),
      this.prisma.contactChannel.findMany({
        where: { isVisible: true },
        orderBy: { sortOrder: 'asc' },
      }),
      this.prisma.uiTranslation.findMany(),
      this.prisma.sectionConfig.findMany({ orderBy: { sortOrder: 'asc' } }),
      this.prisma.themeConfig.findMany(),
      this.prisma.siteSettings.findUnique({
        where: { id: 'main' },
        select: {
          seoTitle: true,
          seoDescription: true,
          ogImageUrl: true,
          faviconUrl: true,
          footerYear: true,
          footerEdition: true,
          techSliderSpeed: true,
        },
      }),
    ]);

    const translations: Record<string, unknown> = {};
    for (const row of translationRows) {
      translations[row.key] = row.value;
    }

    const lightTheme =
      (themeRows.find((t) => t.mode === 'light')?.variables as Record<string, string>) ||
      DEFAULT_LIGHT_THEME;
    const darkTheme =
      (themeRows.find((t) => t.mode === 'dark')?.variables as Record<string, string>) ||
      DEFAULT_DARK_THEME;

    // Strictly public-safe payload — NEVER includes AdminUser or IntegrationSecret
    return {
      profile,
      technologies,
      experiences,
      projects,
      services,
      contacts,
      translations,
      sections,
      themes: {
        light: lightTheme,
        dark: darkTheme,
      },
      settings: settings || {
        seoTitle: { uz: 'Mirsaidbek Turgunov — Web Developer' },
        seoDescription: { uz: 'Personal portfolio' },
        ogImageUrl: null,
        faviconUrl: null,
        footerYear: '2026',
        footerEdition: 'Royal Sapphire Edition',
        techSliderSpeed: 36,
      },
    };
  }

  async recordAnalytics(type: AnalyticsEventType, targetId?: string, userAgent?: string) {
    if (isBotUserAgent(userAgent)) {
      return { recorded: false, reason: 'bot_filtered' };
    }

    const today = new Date().toISOString().slice(0, 10); // YYYY-MM-DD
    const incrementField =
      type === 'PAGE_VIEW'
        ? { pageViews: { increment: 1 } }
        : type === 'PROJECT_CLICK'
          ? { projectClicks: { increment: 1 } }
          : { cvDownloads: { increment: 1 } };

    await this.prisma.dailyStats.upsert({
      where: { date: today },
      update: incrementField,
      create: {
        date: today,
        pageViews: type === 'PAGE_VIEW' ? 1 : 0,
        projectClicks: type === 'PROJECT_CLICK' ? 1 : 0,
        cvDownloads: type === 'CV_DOWNLOAD' ? 1 : 0,
      },
    });

    if (type === 'PROJECT_CLICK' && targetId) {
      await this.prisma.project
        .update({
          where: { id: targetId },
          data: { viewsCount: { increment: 1 } },
        })
        .catch(() => null);
    }

    return { recorded: true };
  }

  async getAnalyticsSummary() {
    const [daily, unreadMessages, totalProjects, recentMessages] = await Promise.all([
      this.prisma.dailyStats.findMany({
        orderBy: { date: 'desc' },
        take: 30,
      }),
      this.prisma.message.count({ where: { status: 'NEW' } }),
      this.prisma.project.count(),
      this.prisma.message.findMany({
        orderBy: { createdAt: 'desc' },
        take: 5,
      }),
    ]);

    const totals = daily.reduce(
      (acc, d) => ({
        totalViews: acc.totalViews + d.pageViews,
        totalProjectClicks: acc.totalProjectClicks + d.projectClicks,
        totalCvDownloads: acc.totalCvDownloads + d.cvDownloads,
      }),
      { totalViews: 0, totalProjectClicks: 0, totalCvDownloads: 0 },
    );

    return {
      ...totals,
      unreadMessages,
      totalProjects,
      daily: daily.reverse(),
      recentMessages,
    };
  }
}
