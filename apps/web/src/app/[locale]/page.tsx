import { notFound } from 'next/navigation';
import { isValidLocale } from '@portfolio/shared';
import { getPublicPortfolio } from '@/lib/api';
import { PortfolioShell } from '@/components/public/PortfolioShell';

export const dynamic = 'force-dynamic';

export default async function LocalePortfolioPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!isValidLocale(locale)) {
    notFound();
  }

  const data = await getPublicPortfolio();
  return <PortfolioShell data={data} locale={locale} />;
}
