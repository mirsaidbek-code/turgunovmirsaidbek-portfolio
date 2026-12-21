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
  '--site-bg-primary': '#F4F7F5',
  '--site-bg-secondary': '#E9F0EC',
  '--site-bg-card': '#FFFFFF',
  '--site-bg-card-hover': '#F8FBF9',
  '--site-text-primary': '#0B1713',
  '--site-text-secondary': '#42564E',
  '--site-text-muted': '#667B72',
  '--site-accent-primary': '#047857',
  '--site-accent-secondary': '#0F766E',
  '--site-accent-glow': '#10B981',
  '--site-on-accent': '#FFFFFF',
  '--site-border-default': '#CBD8D2',
  '--site-border-hover': '#047857',
};

export const DEFAULT_DARK_THEME: SiteThemeVariables = {
  '--site-bg-primary': '#070B0A',
  '--site-bg-secondary': '#0C1311',
  '--site-bg-card': '#111B18',
  '--site-bg-card-hover': '#162420',
  '--site-text-primary': '#F2FBF7',
  '--site-text-secondary': '#9DB4AB',
  '--site-text-muted': '#698077',
  '--site-accent-primary': '#10B981',
  '--site-accent-secondary': '#2DD4BF',
  '--site-accent-glow': '#34D399',
  '--site-on-accent': '#03150E',
  '--site-border-default': '#1E302A',
  '--site-border-hover': '#10B981',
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
