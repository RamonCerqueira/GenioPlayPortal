import type { NextConfig } from 'next';

const API_INTERNAL_URL = process.env.API_INTERNAL_URL || 'http://127.0.0.1:3251';

const nextConfig: NextConfig = {
  reactStrictMode: true,
  transpilePackages: ['@genioplay/shared-types'],
  async rewrites() {
    return [
      {
        source: '/api/v1/:path*',
        destination: `${API_INTERNAL_URL}/api/v1/:path*`
      }
    ];
  }
};

export default nextConfig;
