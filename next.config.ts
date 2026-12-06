
import type { NextConfig } from "next";
import path from "path";

const nextConfig: NextConfig = {
  allowedDevOrigins: ["192.168.1.10"],

  turbopack: {
    root: path.resolve(__dirname),
  },

  images: {
    formats: ["image/webp"],
  },
};

export default nextConfig;
