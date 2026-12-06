import type { MetadataRoute } from "next";
import { products } from "@/data/products";

export default function sitemap(): MetadataRoute.Sitemap {
  const base = "https://bistarwater.com";
  const routes = [
    "",
    "/products",
    "/products/bistar",
    "/products/rewake",
    // "/products/max",
    "/about",
    "/contact",
    "/media",
    "/legal",
  ];
  return [
    ...routes.map((path) => ({ url: `${base}${path}`, lastModified: new Date() })),
    ...products.map((product) => ({
      url: `${base}/products/${product.slug}`,
      lastModified: new Date(),
    })),
  ];
}
