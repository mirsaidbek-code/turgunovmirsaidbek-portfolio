export const SUPPORTED_LOCALES = ['uz', 'ru', 'en'] as const;
export type Locale = (typeof SUPPORTED_LOCALES)[number];
export const DEFAULT_LOCALE: Locale = 'uz';

export interface LocalizedText {
  uz: string;
  ru?: string;
  en?: string;
}

export function isValidLocale(value: string): value is Locale {
  return (SUPPORTED_LOCALES as readonly string[]).includes(value);
}

/**
 * Resolves localized text with strict fallback chain:
 * activeLang -> uz -> en -> ru -> ''
 */
export function resolveLocalizedText(
  value: LocalizedText | Record<string, unknown> | string | null | undefined,
  locale: Locale = DEFAULT_LOCALE,
): string {
  if (!value) return '';
  if (typeof value === 'string') return value;

  const map = value as Record<string, unknown>;
  const candidates = [locale, 'uz', 'en', 'ru'] as const;
  for (const lang of candidates) {
    const text = map[lang];
    if (typeof text === 'string' && text.trim().length > 0) {
      return text;
    }
  }
  return '';
}

export function getMissingLocales(
  value: LocalizedText | Record<string, unknown> | null | undefined,
): Locale[] {
  if (!value || typeof value !== 'object') return [...SUPPORTED_LOCALES];
  const map = value as Record<string, unknown>;
  return SUPPORTED_LOCALES.filter((lang) => {
    const v = map[lang];
    return typeof v !== 'string' || v.trim().length === 0;
  });
}
