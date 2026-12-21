import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    formats: ["image/avif", "image/webp"],
    qualities: [75, 90],
    deviceSizes: [640, 750, 828, 1080, 1200, 1440, 1920, 2560, 3840],
  },
  headers: async () => [
    {
      source: "/((?!_next|images|videos/).*)",
      headers: [
        { key: "Cache-Control", value: "no-cache, must-revalidate" },
      ],
    },
    {
      source: "/videos/:path*",
      headers: [
        { key: "Cache-Control", value: "public, max-age=604800, stale-while-revalidate=2592000" },
      ],
    },
  ],
};

export default nextConfig;
