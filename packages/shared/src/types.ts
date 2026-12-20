import type { LocalizedText } from './i18n';
import type { SectionKey } from './schemas';
import type { SiteThemeVariables, ThemeMode } from './theme';

export interface ProfileDto {
  id: string;
  brandName: string;
  logoUrl: string | null;
  fullName: string;
  isAvailable: boolean;
  portraitUrl: string | null;
  cvUrl: string | null;
  role: LocalizedText;
  statusOpen: LocalizedText;
  statusBusy: LocalizedText;
  heroIntro: LocalizedText;
  heroHeading: LocalizedText;
  heroDescription: LocalizedText;
  vibeBadgeTitle: string;
  vibeBadgeDesc: LocalizedText;
}

export interface TechnologyDto {
  id: string;
  name: string;
  iconType: 'lucide' | 'svg' | 'image';
  iconValue: string;
  category: string | null;
  isVisible: boolean;
  sortOrder: number;
}

export interface ExperienceDto {
  id: string;
  company: string;
  companyLogoUrl: string | null;
  role: LocalizedText;
  description: LocalizedText;
  startDate: string;
  endDate: string | null;
  isCurrent: boolean;
  tags: string[];
  isVisible: boolean;
  sortOrder: number;
}

export interface ProjectDto {
  id: string;
  slug: string;
  title: LocalizedText;
  description: LocalizedText;
  imageUrl: string | null;
  gradient: string | null;
  tags: string[];
  liveUrl: string | null;
  githubUrl: string | null;
  viewsCount: number;
  isFeatured: boolean;
  isVisible: boolean;
  sortOrder: number;
}

export interface ServiceDto {
  id: string;
  icon: string;
  badge: string | null;
  title: LocalizedText;
  description: LocalizedText;
  isVisible: boolean;
  sortOrder: number;
}

export interface ContactChannelDto {
  id: string;
  type: 'telegram' | 'instagram' | 'linkedin' | 'phone' | 'github' | 'email' | 'custom';
  label: string;
  url: string;
  icon: string;
  showInContact: boolean;
  showInFooter: boolean;
  isVisible: boolean;
  sortOrder: number;
}

export type MessageStatus = 'NEW' | 'READ' | 'REPLIED' | 'ARCHIVED';

export interface MessageDto {
  id: string;
  name: string;
  contact: string;
  subject: string | null;
  body: string;
  status: MessageStatus;
  telegramSent: boolean;
  emailSent: boolean;
  notificationError: string | null;
  createdAt: string;
}

export interface SectionConfigDto {
  id: string;
  key: SectionKey;
  isVisible: boolean;
  sortOrder: number;
}

export interface SiteSettingsPublicDto {
  seoTitle: LocalizedText;
  seoDescription: LocalizedText;
  ogImageUrl: string | null;
  faviconUrl: string | null;
  footerYear: string;
  footerEdition: string;
  techSliderSpeed: number;
}

export interface MediaAssetDto {
  id: string;
  fileName: string;
  storagePath: string;
  url: string;
  mimeType: string;
  sizeBytes: number;
  width: number | null;
  height: number | null;
  createdAt: string;
}

export interface DailyStatsDto {
  date: string;
  pageViews: number;
  projectClicks: number;
  cvDownloads: number;
}

export interface AnalyticsSummaryDto {
  totalViews: number;
  totalProjectClicks: number;
  totalCvDownloads: number;
  unreadMessages: number;
  totalProjects: number;
  daily: DailyStatsDto[];
  recentMessages: MessageDto[];
}

export interface PublicPortfolioResponse {
  profile: ProfileDto;
  technologies: TechnologyDto[];
  experiences: ExperienceDto[];
  projects: ProjectDto[];
  services: ServiceDto[];
  contacts: ContactChannelDto[];
  translations: Record<string, LocalizedText>;
  sections: SectionConfigDto[];
  themes: Record<ThemeMode, SiteThemeVariables>;
  settings: SiteSettingsPublicDto;
}
