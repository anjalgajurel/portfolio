import type { NextConfig } from 'next';

const config: NextConfig = {
  reactStrictMode: true,
  trailingSlash: false,
  turbopack: { root: import.meta.dirname },
  images: { formats: ['image/avif', 'image/webp'] },
};

export default config;
