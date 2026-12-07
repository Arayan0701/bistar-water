
import type { NextConfig } from "next";
import path from "path";

const nextConfig: NextConfig = {
  allowedDevOrigins: ["192.168.1.10"],

  turbopack: {
    root: path.resolve(__dirname),
  },

  trailingSlash: true,

  images: {
    formats: ["image/webp"],
    unoptimized: true,
  },

  async headers() {
    return [
      {
        source: "/pdf.worker.min.mjs",
        headers: [
          {
            key: "Content-Type",
            value: "application/javascript; charset=utf-8",
          },
        ],
      },
    ];
  },
};

export default nextConfig;
