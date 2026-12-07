import type { NextConfig } from "next";
import path from "path";

const nextConfig: NextConfig = {
  allowedDevOrigins: ["192.168.1.10"],

  turbopack: {
    root: path.resolve(__dirname),
  },

  output: "export",

  basePath: "",

  trailingSlash: true,

  images: {
    formats: ["image/webp"],
    unoptimized: true,
  },
};

export default nextConfig;