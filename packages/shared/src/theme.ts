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
  '--site-bg-primary': '#FBF8FF',
  '--site-bg-secondary': '#F3F2FF',
  '--site-bg-card': '#FFFFFF',
  '--site-bg-card-hover': '#ECECFF',
  '--site-text-primary': '#091747',
  '--site-text-secondary': '#424754',
  '--site-text-muted': '#727785',
  '--site-accent-primary': '#0058BE',
  '--site-accent-secondary': '#2170E4',
  '--site-accent-glow': '#789DFE',
  '--site-on-accent': '#FFFFFF',
  '--site-border-default': '#C2C6D6',
  '--site-border-hover': '#2170E4',
};

export const DEFAULT_DARK_THEME: SiteThemeVariables = {
  '--site-bg-primary': '#091747',
  '--site-bg-secondary': '#0B1D5C',
  '--site-bg-card': '#1746A2',
  '--site-bg-card-hover': '#0D2C8E',
  '--site-text-primary': '#E6F0FF',
  '--site-text-secondary': '#B8C4FD',
  '--site-text-muted': '#7DB2FF',
  '--site-accent-primary': '#3B82F6',
  '--site-accent-secondary': '#7DB2FF',
  '--site-accent-glow': '#7DB2FF',
  '--site-on-accent': '#FFFFFF',
  '--site-border-default': '#2A4699',
  '--site-border-hover': '#7DB2FF',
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
