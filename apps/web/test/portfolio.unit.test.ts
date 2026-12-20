import { describe, expect, it } from 'vitest';
import {
  buildSiteThemeCss,
  DEFAULT_DARK_THEME,
  DEFAULT_LIGHT_THEME,
  resolveLocalizedText,
} from '@portfolio/shared';
import { FALLBACK_PORTFOLIO } from '../src/lib/fallback-data';

describe('Shared i18n & Theme Isolation Unit Tests', () => {
  it('resolves 3-language fallback chain strictly: activeLang -> uz -> en -> ru', () => {
    expect(resolveLocalizedText({ uz: 'Salom', ru: 'Привет', en: 'Hello' }, 'ru')).toBe('Привет');
    expect(resolveLocalizedText({ uz: 'Salom', ru: '', en: 'Hello' }, 'ru')).toBe('Salom');
    expect(resolveLocalizedText({ uz: '', ru: 'Привет', en: 'Hello' }, 'uz')).toBe('Hello');
    expect(resolveLocalizedText({ uz: '', ru: 'Привет', en: '' }, 'en')).toBe('Привет');
  });

  it('builds isolated --site-* CSS variables and rejects unsafe values', () => {
    const css = buildSiteThemeCss(
      { '--site-bg-primary': 'red; } body { display: none' },
      { '--site-accent-primary': '#112233' },
    );
    expect(css).toContain(`--site-bg-primary: ${DEFAULT_LIGHT_THEME['--site-bg-primary']};`);
    expect(css).toContain('--site-accent-primary: #112233;');
    expect(css).not.toContain('--admin-');
    expect(css).toContain(`[data-site-theme="dark"]`);
    expect(css).toContain(DEFAULT_DARK_THEME['--site-bg-primary']);
  });

  it('fallback portfolio contains 6 ordered sections and no /admin links', () => {
    expect(FALLBACK_PORTFOLIO.sections.map((s) => s.key)).toEqual([
      'hero',
      'technologies',
      'experience',
      'projects',
      'services',
      'contact',
    ]);
    expect(JSON.stringify(FALLBACK_PORTFOLIO.contacts)).not.toContain('/admin');
  });
});
