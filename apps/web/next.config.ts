import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  transpilePackages: ['@tang/shared'],
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'media.tangnewspaper.com',
      },
    ],
  },
};

export default nextConfig;
