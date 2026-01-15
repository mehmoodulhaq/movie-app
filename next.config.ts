// import type { NextConfig } from "next";
// import createNextIntlPlugin from 'next-intl/plugin';

// const withNextIntl = createNextIntlPlugin('./src/i18n.ts');

// const nextConfig: NextConfig = {
//   serverExternalPackages: ['typeorm'],
//   productionBrowserSourceMaps: true,
//   images: {
//     remotePatterns: [
//       {
//         protocol: 'http',
//         hostname: 'localhost',
//       },
//     ],
//   },
// };

// export default withNextIntl(nextConfig);

import type { NextConfig } from "next";
import createNextIntlPlugin from 'next-intl/plugin';

const withNextIntl = createNextIntlPlugin('./src/i18n.ts');

const nextConfig: NextConfig = {
  // Your existing settings
  serverExternalPackages: ['typeorm'],

  // Performance optimizations

  experimental: {
    workerThreads: false,
    cpus: 1,
  },

  // Image configuration (merged)
  images: {
    remotePatterns: [
      {
        protocol: 'http',
        hostname: 'localhost',
      },
      {
        protocol: 'https',
        hostname: 'res.cloudinary.com',
      },
    ],
    formats: ['image/webp'],
  },

  // Production optimizations
  productionBrowserSourceMaps: false, // Changed from true - improves build time & security
  compress: true,
  output: 'standalone',

  // ----------------------------------------------------------------------
  // Webpack Configuration
  // ----------------------------------------------------------------------
  // Fix for TypeORM entity metadata issues in production (minification)
  // Although we implemented a code-level fix (Split Imports), this is a 
  // configuration-level safeguard to ensure class names are preserved 
  // or minification is disabled for the server bundle.
  webpack: (config, { isServer }) => {
    if (isServer) {
      // Disable minification for server bundle to keep entity class names intact
      // This solves "Entity metadata for X was not found" errors
      config.optimization.minimize = false;
    }
    return config;
  },
};

export default withNextIntl(nextConfig);
