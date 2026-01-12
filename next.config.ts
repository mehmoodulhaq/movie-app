import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  serverExternalPackages: ['typeorm'],
  productionBrowserSourceMaps: true,
};

export default nextConfig;
