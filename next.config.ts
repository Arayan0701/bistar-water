
import type { NextConfig } from "next";
import path from "path";

const isProduction = process.env.NODE_ENV === "production";

const nextConfig: NextConfig = {
  allowedDevOrigins: ["192.168.1.10"],

  turbopack: {
    root: path.resolve(__dirname),
  },

  output: "export",

  // GitHub repository deployment path
  basePath: isProduction ? "/bistar-water" : "",

  trailingSlash: true,

  images: {
    formats: ["image/webp"],
    unoptimized: true,
  },
};

export default nextConfig;
