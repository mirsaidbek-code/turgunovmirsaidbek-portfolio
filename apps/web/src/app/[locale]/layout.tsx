import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import {
  buildSiteThemeCss,
  isValidLocale,
  resolveLocalizedText,
  SUPPORTED_LOCALES,
  type Locale,
} from '@portfolio/shared';
import { getPublicPortfolio } from '@/lib/api';

export function generateStaticParams() {
  return SUPPORTED_LOCALES.map((locale) => ({ locale }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const lang: Locale = isValidLocale(locale) ? locale : 'uz';
  const data = await getPublicPortfolio();
  const baseUrl = (process.env.NEXT_PUBLIC_SITE_URL || 'https://mirsaidbek.uz').replace(/\/$/, '');

  const title = resolveLocalizedText(data.settings.seoTitle, lang) || 'Mirsaidbek Turgunov';
  const description = resolveLocalizedText(data.settings.seoDescription, lang);

  return {
    title,
    description,
    alternates: {
      canonical: `${baseUrl}/${lang}`,
      languages: {
        uz: `${baseUrl}/uz`,
        ru: `${baseUrl}/ru`,
        en: `${baseUrl}/en`,
        'x-default': `${baseUrl}/uz`,
      },
    },
    openGraph: {
      title,
      description,
      url: `${baseUrl}/${lang}`,
      type: 'website',
      ...(data.settings.ogImageUrl ? { images: [{ url: data.settings.ogImageUrl }] } : {}),
    },
    ...(data.settings.faviconUrl ? { icons: { icon: data.settings.faviconUrl } } : {}),
  };
}

export default async function LocaleLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!isValidLocale(locale)) {
    notFound();
  }

  const data = await getPublicPortfolio();
  const themeCss = buildSiteThemeCss(data.themes.light, data.themes.dark);

  // Small inline script prevents FOUC by setting saved data-site-theme before paint
  const initThemeScript = `
    (function() {
      try {
        var saved = localStorage.getItem('portfolio_site_theme');
        var mode = (saved === 'light' || saved === 'dark') ? saved : 'dark';
        document.documentElement.setAttribute('data-site-theme', mode);
      } catch (e) {
        document.documentElement.setAttribute('data-site-theme', 'dark');
      }
    })();
  `;

  return (
    <>
      <style id="dynamic-site-theme" dangerouslySetInnerHTML={{ __html: themeCss }} />
      <script dangerouslySetInnerHTML={{ __html: initThemeScript }} />
      {children}
    </>
  );
}
