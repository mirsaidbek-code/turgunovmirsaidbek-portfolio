import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  transpilePackages: ['@portfolio/shared'],
  images: {
    unoptimized: true,
  },
};

export default nextConfig;
