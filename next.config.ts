import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  devIndicators: false,
  // Os formulários do RH aceitam PDFs de 5 MB convertidos em base64.
  experimental: { serverActions: { bodySizeLimit: "8mb" } },
  async headers() {
    return [{
      source: "/sw.js",
      headers: [
        { key: "Content-Type", value: "application/javascript; charset=utf-8" },
        { key: "Cache-Control", value: "no-cache, no-store, must-revalidate" },
        { key: "Content-Security-Policy", value: "default-src 'self'; script-src 'self'; object-src 'none'" },
      ],
    }];
  },
  async redirects() {
    return [{ source: "/login", destination: "/auth", permanent: true }];
  },
  images: {
    formats: ["image/avif", "image/webp"],
    remotePatterns: [
      { protocol: "https", hostname: "images.unsplash.com" },
      { protocol: "https", hostname: "enactus.org.br" },
    ],
  },
};

export default nextConfig;
