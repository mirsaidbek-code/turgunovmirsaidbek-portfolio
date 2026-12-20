import type { PublicPortfolioResponse } from '@portfolio/shared';
import { FALLBACK_PORTFOLIO } from './fallback-data';

const API_INTERNAL_URL = (process.env.API_INTERNAL_URL || 'http://localhost:4000').replace(/\/$/, '');

/**
 * Fetches public portfolio data on the server with ISR tag 'portfolio'
 * and a graceful fallback so Vercel builds never fail when Render Free is sleeping.
 */
export async function getPublicPortfolio(): Promise<PublicPortfolioResponse> {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 5000);

  try {
    const res = await fetch(`${API_INTERNAL_URL}/api/v1/public/portfolio`, {
      next: { revalidate: 300, tags: ['portfolio'] },
      signal: controller.signal,
    });
    clearTimeout(timeout);
    if (!res.ok) {
      return FALLBACK_PORTFOLIO;
    }
    const data = (await res.json()) as Partial<PublicPortfolioResponse>;
    if (!data?.profile) {
      return FALLBACK_PORTFOLIO;
    }
    return {
      ...FALLBACK_PORTFOLIO,
      ...data,
      themes: data.themes ?? FALLBACK_PORTFOLIO.themes,
      settings: data.settings ?? FALLBACK_PORTFOLIO.settings,
      sections: data.sections?.length ? data.sections : FALLBACK_PORTFOLIO.sections,
      translations: {
        ...FALLBACK_PORTFOLIO.translations,
        ...(data.translations || {}),
      },
    };
  } catch {
    clearTimeout(timeout);
    return FALLBACK_PORTFOLIO;
  }
}

/**
 * Client-side same-origin fetch helper (/api/v1/* proxied by next.config rewrites).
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
