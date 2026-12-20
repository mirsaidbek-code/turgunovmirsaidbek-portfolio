import type { MetadataRoute } from 'next';

export default function robots(): MetadataRoute.Robots {
  const baseUrl = (process.env.NEXT_PUBLIC_SITE_URL || 'https://mirsaidbek.uz').replace(/\/$/, '');
  return {
    rules: [
      {
        userAgent: '*',
        allow: ['/uz', '/ru', '/en'],
        disallow: ['/admin', '/admin/', '/api/'],
      },
    ],
    sitemap: `${baseUrl}/sitemap.xml`,
  };
}
