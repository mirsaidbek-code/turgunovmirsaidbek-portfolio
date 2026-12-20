import {
  DEFAULT_DARK_THEME,
  DEFAULT_LIGHT_THEME,
  type ContactChannelDto,
  type ExperienceDto,
  type LocalizedText,
  type ProfileDto,
  type ProjectDto,
  type PublicPortfolioResponse,
  type SectionConfigDto,
  type ServiceDto,
  type SiteSettingsPublicDto,
  type TechnologyDto,
} from '@portfolio/shared';
import { FALLBACK_PORTFOLIO } from './fallback-data';
import { isSupabaseConfigured, sbRest } from './supabase-rest';

const API_INTERNAL_URL = process.env.API_INTERNAL_URL?.trim().replace(/\/$/, '');

async function fetchPortfolioFromSupabase(): Promise<PublicPortfolioResponse> {
  const [
    profiles,
    technologies,
    experiences,
    projects,
    services,
    contacts,
    translationRows,
    sections,
    themeRows,
    settingsRows,
  ] = await Promise.all([
    sbRest<ProfileDto[]>('Profile', { query: 'id=eq.main&limit=1' }),
    sbRest<TechnologyDto[]>('Technology', { query: 'isVisible=eq.true&order=sortOrder.asc' }),
    sbRest<ExperienceDto[]>('Experience', { query: 'isVisible=eq.true&order=sortOrder.asc' }),
    sbRest<ProjectDto[]>('Project', { query: 'isVisible=eq.true&order=sortOrder.asc' }),
    sbRest<ServiceDto[]>('Service', { query: 'isVisible=eq.true&order=sortOrder.asc' }),
    sbRest<ContactChannelDto[]>('ContactChannel', { query: 'isVisible=eq.true&order=sortOrder.asc' }),
    sbRest<Array<{ key: string; value: LocalizedText }>>('UiTranslation', { query: 'select=key,value' }),
    sbRest<SectionConfigDto[]>('SectionConfig', { query: 'order=sortOrder.asc' }),
    sbRest<Array<{ mode: 'light' | 'dark'; variables: Record<string, string> }>>('ThemeConfig', { query: 'select=mode,variables' }),
    sbRest<SiteSettingsPublicDto[]>('SiteSettings', {
      query: 'id=eq.main&select=seoTitle,seoDescription,ogImageUrl,faviconUrl,footerYear,footerEdition,techSliderSpeed&limit=1',
    }),
  ]);

  const translations: Record<string, LocalizedText> = { ...FALLBACK_PORTFOLIO.translations };
  for (const row of translationRows || []) {
    translations[row.key] = row.value;
  }

  const lightVars = themeRows?.find((t) => t.mode === 'light')?.variables;
  const darkVars = themeRows?.find((t) => t.mode === 'dark')?.variables;

  return {
    profile: profiles?.[0] ?? FALLBACK_PORTFOLIO.profile,
    technologies: technologies ?? [],
    experiences: experiences ?? [],
    projects: projects ?? [],
    services: services ?? [],
    contacts: contacts ?? [],
    translations,
    sections: sections?.length ? sections : FALLBACK_PORTFOLIO.sections,
    themes: {
      light: { ...DEFAULT_LIGHT_THEME, ...(lightVars || {}) },
      dark: { ...DEFAULT_DARK_THEME, ...(darkVars || {}) },
    },
    settings: settingsRows?.[0] ?? FALLBACK_PORTFOLIO.settings,
  };
}

/**
 * Fetches public portfolio data on the server:
 * 1) Uses Render NestJS API if API_INTERNAL_URL is configured (non-localhost)
 * 2) Otherwise reads directly from Supabase PostgreSQL if SUPABASE_URL is configured
 * 3) Falls back gracefully during static build if neither is available
 */
export async function getPublicPortfolio(): Promise<PublicPortfolioResponse> {
  if (API_INTERNAL_URL && !API_INTERNAL_URL.includes('localhost:4000')) {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 5000);
    try {
      const res = await fetch(`${API_INTERNAL_URL}/api/v1/public/portfolio`, {
        next: { revalidate: 300, tags: ['portfolio'] },
        signal: controller.signal,
      });
      clearTimeout(timeout);
      if (res.ok) {
        const data = (await res.json()) as Partial<PublicPortfolioResponse>;
        if (data?.profile) {
          return {
            ...FALLBACK_PORTFOLIO,
            ...data,
            themes: data.themes ?? FALLBACK_PORTFOLIO.themes,
            settings: data.settings ?? FALLBACK_PORTFOLIO.settings,
            sections: data.sections?.length ? data.sections : FALLBACK_PORTFOLIO.sections,
            translations: { ...FALLBACK_PORTFOLIO.translations, ...(data.translations || {}) },
          };
        }
      }
    } catch {
      clearTimeout(timeout);
    }
  }

  if (isSupabaseConfigured()) {
    try {
      return await fetchPortfolioFromSupabase();
    } catch {
      return FALLBACK_PORTFOLIO;
    }
  }

  return FALLBACK_PORTFOLIO;
}

/**
 * Client-side same-origin fetch helper (/api/v1/*).
 * Includes HttpOnly cookies automatically.
 */
export async function apiFetch<T>(
  path: string,
  options: RequestInit = {},
): Promise<T> {
  const url = path.startsWith('/api/') ? path : `/api/v1${path.startsWith('/') ? path : `/${path}`}`;
  const isFormData = options.body instanceof FormData;

  const res = await fetch(url, {
    ...options,
    credentials: 'include',
    headers: {
      ...(isFormData ? {} : { 'Content-Type': 'application/json' }),
      ...(options.headers || {}),
    },
  });

  if (!res.ok) {
    let message = `Request failed (${res.status})`;
    try {
      const body = await res.json();
      if (body?.message) {
        message = Array.isArray(body.message) ? body.message.join(', ') : String(body.message);
      }
    } catch {
      // ignore json parse error
    }
    const err = new Error(message) as Error & { status?: number };
    err.status = res.status;
    throw err;
  }

  if (res.status === 204) return undefined as T;
  return res.json() as Promise<T>;
}
