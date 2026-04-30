import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  transpilePackages: ["@echo/shared"],
  turbopack: {},
};

export default nextConfig;
