import type { NextConfig } from "next";

const STATIC_CACHE_CONTROL = "public, max-age=31536000, immutable";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  images: {
    formats: ["image/avif", "image/webp"],
    minimumCacheTTL: 31536000,
  },
  async headers() {
    return [
      {
        source: "/brand/:path*",
        headers: [{ key: "Cache-Control", value: STATIC_CACHE_CONTROL }],
      },
      {
        source: "/especialistas/:path*",
        headers: [{ key: "Cache-Control", value: STATIC_CACHE_CONTROL }],
      },
      {
        source: "/videos/:path*",
        headers: [{ key: "Cache-Control", value: STATIC_CACHE_CONTROL }],
      },
      {
        source: "/thumbnails/:path*",
        headers: [{ key: "Cache-Control", value: STATIC_CACHE_CONTROL }],
      },
      {
        source: "/caixa-rapido/:path*",
        headers: [{ key: "Cache-Control", value: STATIC_CACHE_CONTROL }],
      },
    ];
  },
};

export default nextConfig;
