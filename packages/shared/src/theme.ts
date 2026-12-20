export type ThemeMode = 'light' | 'dark';

export interface SiteThemeVariables {
  '--site-bg-primary': string;
  '--site-bg-secondary': string;
  '--site-bg-card': string;
  '--site-bg-card-hover': string;
  '--site-text-primary': string;
  '--site-text-secondary': string;
  '--site-text-muted': string;
  '--site-accent-primary': string;
  '--site-accent-secondary': string;
  '--site-accent-glow': string;
  '--site-on-accent': string;
  '--site-border-default': string;
  '--site-border-hover': string;
}

export const SITE_THEME_KEYS = [
  '--site-bg-primary',
  '--site-bg-secondary',
  '--site-bg-card',
  '--site-bg-card-hover',
  '--site-text-primary',
  '--site-text-secondary',
  '--site-text-muted',
  '--site-accent-primary',
  '--site-accent-secondary',
  '--site-accent-glow',
  '--site-on-accent',
  '--site-border-default',
  '--site-border-hover',
] as const;

export const DEFAULT_LIGHT_THEME: SiteThemeVariables = {
  '--site-bg-primary': '#FAFBFF',
  '--site-bg-secondary': '#F1F5FD',
  '--site-bg-card': '#FFFFFF',
  '--site-bg-card-hover': '#EEF3FF',
  '--site-text-primary': '#0B1226',
  '--site-text-secondary': '#475569',
  '--site-text-muted': '#64748B',
  '--site-accent-primary': '#2563EB',
  '--site-accent-secondary': '#0EA5E9',
  '--site-accent-glow': '#60A5FA',
  '--site-on-accent': '#FFFFFF',
  '--site-border-default': '#DCE4F5',
  '--site-border-hover': '#2563EB',
};

export const DEFAULT_DARK_THEME: SiteThemeVariables = {
  '--site-bg-primary': '#060B18',
  '--site-bg-secondary': '#0C1428',
  '--site-bg-card': '#111C38',
  '--site-bg-card-hover': '#172549',
  '--site-text-primary': '#F1F5FF',
  '--site-text-secondary': '#A5B4D4',
  '--site-text-muted': '#6E82AD',
  '--site-accent-primary': '#4F7CFF',
  '--site-accent-secondary': '#38BDF8',
  '--site-accent-glow': '#60A5FA',
  '--site-on-accent': '#FFFFFF',
  '--site-border-default': '#1E2E54',
  '--site-border-hover': '#4F7CFF',
};

const SAFE_COLOR_REGEX = /^#[0-9a-fA-F]{3,8}$|^rgba?\(\s*\d{1,3}\s*,\s*\d{1,3}\s*,\s*\d{1,3}(\s*,\s*(0|1|0?\.\d+))?\s*\)$/;

export function sanitizeCssColor(value: unknown, fallback: string): string {
  if (typeof value === 'string' && SAFE_COLOR_REGEX.test(value.trim())) {
    return value.trim();
  }
  return fallback;
}

export function buildSiteThemeCss(
  light?: Partial<SiteThemeVariables> | Record<string, string>,
  dark?: Partial<SiteThemeVariables> | Record<string, string>,
): string {
  const lightRules = SITE_THEME_KEYS.map((key) => {
    const val = sanitizeCssColor(light?.[key], DEFAULT_LIGHT_THEME[key]);
    return `  ${key}: ${val};`;
  }).join('\n');

  const darkRules = SITE_THEME_KEYS.map((key) => {
    const val = sanitizeCssColor(dark?.[key], DEFAULT_DARK_THEME[key]);
    return `  ${key}: ${val};`;
  }).join('\n');

  return `:root, [data-site-theme="light"] {\n${lightRules}\n}\n[data-site-theme="dark"] {\n${darkRules}\n}`;
}
