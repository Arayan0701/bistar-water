"use client";

import { useMemo, useState } from "react";
import { maxCategories, type Product } from "@/data/products";
import { ProductCard } from "@/components/ui/ProductCard";

export function MaxProductGrid({ products }: { products: Product[] }) {
  const [cat, setCat] = useState<(typeof maxCategories)[number]>("All");
  const list = useMemo(
    () => (cat === "All" ? products : products.filter((p) => p.categoryLabel === cat)),
    [cat, products]
  );

  return (
    <section className="container-page py-20">
      <div className="flex flex-wrap gap-2">
        {maxCategories.map((item) => (
          <button
            key={item}
            type="button"
            onClick={() => setCat(item)}
            className={`focus-ring rounded-full px-4 py-2 text-sm ${cat === item ? "bg-ink text-paper" : "border border-ink/15"}`}
          >
            {item}
          </button>
        ))}
      </div>
      <div className="mt-8 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
        {list.map((product) => (
          <ProductCard key={product.slug} product={product} />
        ))}
      </div>
    </section>
  );
}
