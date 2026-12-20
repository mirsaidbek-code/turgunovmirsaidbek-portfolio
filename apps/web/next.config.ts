import type { NextConfig } from 'next';

const apiInternalUrl = (process.env.API_INTERNAL_URL || 'http://localhost:4000').replace(/\/$/, '');

const nextConfig: NextConfig = {
  transpilePackages: ['@portfolio/shared'],
  images: {
    unoptimized: true,
  },
  // Same-origin proxy: resolves cross-origin HttpOnly cookie blocking between Vercel and Render
  async rewrites() {
    return [
      {
        source: '/api/v1/:path*',
        destination: `${apiInternalUrl}/api/v1/:path*`,
      },
    ];
  },
};

export default nextConfig;
