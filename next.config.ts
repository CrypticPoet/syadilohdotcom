import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  cacheComponents: true,
  ...(process.env.SOCIAL_PILOT === "local" ? { devIndicators: false as const } : {}),
  turbopack: { root: process.cwd() },
  outputFileTracingRoot: process.cwd(),
  images: {
    remotePatterns: [
      { protocol: "https", hostname: "upload.wikimedia.org" },
      { protocol: "https", hostname: "thumb.wikimedia.org" },
      { protocol: "https", hostname: "images.unsplash.com" },
    ],
  },
  allowedDevOrigins: ["192.168.1.16"],
};

export default nextConfig;
