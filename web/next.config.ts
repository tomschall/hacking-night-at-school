import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Static HTML export → served by nginx (see Dockerfile)
  output: "export",
  trailingSlash: true,
  images: { unoptimized: true },
  poweredByHeader: false,
};

export default nextConfig;
