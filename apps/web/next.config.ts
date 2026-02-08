import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  transpilePackages: ["@fisio/shared"],
  experimental: {
    typedRoutes: false
  }
};

export default nextConfig;
