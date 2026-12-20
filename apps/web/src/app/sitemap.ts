import type { MetadataRoute } from 'next';

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = (process.env.NEXT_PUBLIC_SITE_URL || 'https://mirsaidbek.uz').replace(/\/$/, '');
  const now = new Date();
  return [
    { url: `${baseUrl}/uz`, lastModified: now, changeFrequency: 'weekly', priority: 1 },
    { url: `${baseUrl}/ru`, lastModified: now, changeFrequency: 'weekly', priority: 0.9 },
    { url: `${baseUrl}/en`, lastModified: now, changeFrequency: 'weekly', priority: 0.9 },
  ];
}
