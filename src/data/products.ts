
export type BrandKey =
  | "bistar"
  | "rewake"
  | "max"
  | "rewake-luxe";

export type Product = {
  slug: string;
  name: string;
  brand: BrandKey;
  category: "water" | "soft-drink" | "juice" | "soda";
  categoryLabel: string;
  sizes: string[];
  description: string;
  image: string;
  gallery?: string[];
  gallerySizes?: string[];
  aka?: string;
  accent: string;
  ingredients?: string[];
  notes?: string[];
};

export const brands: Record<
  BrandKey,
  {
    name: string;
    tagline: string;
    logo: string;
    href: string;
    summary: string;
  }
> = {
  bistar: {
    name: "Bistar",
    tagline: "Packaged Drinking Water",
    logo: "/images/logos/bistar game logo.png",
    href: "/products/bistar",
    summary:
      "Pure, refreshing packaged drinking water designed to keep you hydrated throughout the day.",
  },

  rewake: {
    name: "Rewake",
    tagline: "Premium Drinking Water",
    logo: "/images/logos/rewake.png",
    href: "/products/rewake",
    summary:
      "Rewake Premium Drinking Water is crafted for purity, freshness, and everyday wellness. Enriched with minerals and alkaline pH for a smooth, balanced taste.",
  },

  max: {
    name: "Max",
    tagline: "Soft Drinks & Juices",
    logo: "/images/logos/max.png",
    href: "/products/max",
    summary:
      "Discover the bold and refreshing world of Max Beverages with premium sodas, juices, and flavorful drinks.",
  },

  "rewake-luxe": {
    name: "Rewake Luxe",
    tagline: "Premium Drinking Water in Glass Bottle",
    logo: "/images/logos/rewake-luxe.png",
    href: "/products/rewake-luxe",
    summary:
      "Rewake Luxe is premium drinking water presented in an elegant glass bottle, designed for luxury hotels, fine-dining restaurants, premium cafés, and special occasions.",
  },
};

export const products: Product[] = [
  // --------------------------------------------------
  // BISTAR PRODUCTS
  // --------------------------------------------------

  {
    slug: "bistar-water",
    name: "Bistar Drinking Water",
    brand: "bistar",
    category: "water",
    categoryLabel: "Packaged Drinking Water",
    sizes: ["200 ml", "500 ml", "1 ltr"],
    description:
      "Bistar Water is pure, refreshing packaged drinking water designed to keep you hydrated throughout the day. Carefully processed and hygienically packed, it delivers crisp taste and consistent quality in every sip. Perfect for daily consumption, travel, events, and on-the-go refreshment, Bistar Water ensures freshness you can trust, anytime, anywhere.",
    image: "/images/products/bistar-normal.png",
    gallery: [
      "/images/products/200ml normal.png",
      "/images/products/500ml normal.png",
      "/images/products/1ltr normal.png",
    ],
    accent: "#d80880",
  },

  {
    slug: "bistar-pro",
    name: "Bistar Pro",
    brand: "bistar",
    category: "water",
    categoryLabel: "Packaged Drinking Water",
    sizes: ["200 ml", "500 ml", "1 ltr"],
    description:
      "Bistar Pro is premium packaged drinking water crafted to deliver purity, freshness, and reliable quality in every sip. Carefully processed and hygienically packed, it offers a refreshing hydration experience with consistent taste and high-quality standards. Ideal for corporate events, weddings, celebrations, hospitality, and everyday use, Bistar Pro adds a touch of premium freshness to every occasion.",
    image: "/images/products/bistar-premium.png",
    gallery: [
      "/images/products/200ml pro.png",
      "/images/products/500ml pro.png",
      "/images/products/1 ltr pro.png",
    ],
    accent: "#d80880",
  },

  // --------------------------------------------------
  // REWAKE PRODUCTS
  // --------------------------------------------------

  {
    slug: "rewake",
    name: "Rewake Premium Drinking Water",
    brand: "rewake",
    category: "water",
    categoryLabel: "Premium Drinking Water",
    sizes: ["200 ml", "500 ml", "1 ltr"],
    description:
      "Rewake is refreshing packaged drinking water designed to keep you hydrated with purity, freshness, and great taste. Carefully processed and hygienically packed, it delivers clean and crisp hydration you can enjoy throughout the day. Perfect for restaurants, cafés, offices, travel, events, and daily consumption, Rew@ke brings trusted quality and refreshing moments wherever life takes you.",
    image: "/images/products/rewake-hero.png",
    gallery: [
      "/images/products/200ml.png",
      "/images/products/500ml.png",
      "/images/products/1ltr.png",
    ],
    accent: "#00a858",
  },

  // --------------------------------------------------
  // REWAKE LUXE - GLASS BOTTLE
  // --------------------------------------------------

  {
    slug: "rewake-luxe",
    name: "Rewake Luxe",
    brand: "rewake-luxe",
    category: "water",
    categoryLabel: "Premium Drinking Water in Glass Bottle",
    sizes: ["250 ml", "750 ml"],
    description:
      "Rewake Luxe is premium drinking water presented in an elegant glass bottle, designed to elevate every drinking experience. Carefully processed and hygienically bottled, it delivers pure, refreshing hydration with a clean and crisp taste. Perfect for luxury hotels, fine-dining restaurants, premium cafés, corporate gatherings, and special occasions, Rewake Luxe combines quality, elegance, and sophistication in every serving.",
    image: "/images/products/rewake-luxe.png",
    gallery: [
      "/images/products/rewake-luxe.png",
      "/images/products/rewake-luxe-750.png",
    ],
    accent: "#00a858",
  },

  // --------------------------------------------------
  // MAX PRODUCTS
  // --------------------------------------------------

  {
    slug: "bistar-sadi-soda",
    name: "Bistar Sadi Soda",
    brand: "max",
    category: "soda",
    categoryLabel: "Soda Water",
    sizes: ["300 ml", "700 ml"],
    description:
      "Bistar Sadi Soda delivers powerful fizz with a clean, crisp taste that instantly refreshes. Crafted with high carbonation and consistent quality, it's perfect for mixing, celebrations, and everyday refreshment. Strong bubbles, sharp sparkle, and reliable purity make Bistar Sadi Soda the ideal choice for any moment.",
    image: "/images/products/sadi-soda.png",
    notes: ["Super Strong"],
    accent: "#111111",
  },

  {
    slug: "happy-appy",
    name: "Max Happy Appy",
    aka: "Apple",
    brand: "max",
    category: "soft-drink",
    categoryLabel: "Soft Drinks",
    sizes: ["200 ml"],
    description:
      "Max Happy Appy (Apple) is a refreshing apple-flavoured soft drink with a smooth, fruity taste and gentle fizz. Crisp and naturally sweet, it delivers a refreshing sip that keeps you feeling fresh and happy anytime.",
    image: "/images/products/happy-appy.png",
    ingredients: [
      "Carbonated water",
      "Sugar",
      "Apple juice concentrate",
    ],
    accent: "#111111",
  },

  {
    slug: "coke-star",
    name: "Max Coke Star",
    brand: "max",
    category: "soft-drink",
    categoryLabel: "Soft Drinks",
    sizes: ["200 ml", "1.25 ltr", "2.25 ltr"],
    description:
      "Max Coke Star delivers a bold, classic cola taste with a strong fizz that refreshes instantly. Rich in flavor and perfectly carbonated, it's the ideal soft drink to energize your moments anytime, anywhere.",
    image: "/images/products/coke-star.png",
    accent: "#111111",
  },

  {
    slug: "fizzy-sprity",
    name: "Max Fizzy Sprity",
    aka: "Green",
    brand: "max",
    category: "soft-drink",
    categoryLabel: "Soft Drinks",
    sizes: ["200 ml", "1.25 ltr", "2.25 ltr"],
    description:
      "Max Fizzy Sprity (Green) is a crisp and refreshing soft drink with a lively lemon-lime flavor and sparkling fizz. Light, cool, and energizing, it's the perfect refreshment to uplift your mood anytime, anywhere.",
    image: "/images/products/fizzy-sprity.png",
    ingredients: ["Carbonated water", "Sugar", "Citric acid"],
    accent: "#111111",
  },

  {
    slug: "citrusy-lemon",
    name: "Max Citrusy Lemon",
    aka: "Limka",
    brand: "max",
    category: "soft-drink",
    categoryLabel: "Soft Drinks",
    sizes: ["200 ml"],
    description:
      "Max Citrusy Lemon (Limka) is a refreshing lemon-flavoured soft drink with a sharp, tangy citrus punch. Light, fizzy, and instantly cooling, it's the perfect drink to beat the heat and refresh your senses.",
    image: "/images/products/citrusy-lemon.png",
    accent: "#111111",
  },

  {
    slug: "pure-malt",
    name: "Max Pure Malt",
    aka: "Frutico",
    brand: "max",
    category: "soft-drink",
    categoryLabel: "Soft Drinks",
    sizes: ["200 ml"],
    description:
      "Max Pure Malt (Frutico) is a rich and refreshing malt-based soft drink with a smooth, satisfying taste. Perfectly balanced and energizing, it delivers a classic malt flavour that refreshes and uplifts with every sip.",
    image: "/images/products/pure-malt.png",
    accent: "#111111",
  },

  {
    slug: "poppy-orange",
    name: "Max Poppy Orange",
    brand: "max",
    category: "soft-drink",
    categoryLabel: "Soft Drinks",
    sizes: ["200 ml", "1.25 ltr", "2.25 ltr"],
    description:
      "Max Poppy Orange is a refreshing soft drink bursting with the zesty, tangy taste of juicy oranges. With its crisp fizz and vibrant flavor, it's the perfect pick-me-up to refresh your mood anytime, anywhere.",
    image: "/images/products/poppy-orange.png",
    accent: "#111111",
  },

  {
    slug: "kutchhi-jeera",
    name: "Max Kutchhi Jeera",
    brand: "max",
    category: "soda",
    categoryLabel: "Soda Water",
    sizes: ["200 ml", "1.25 ltr", "2.25 ltr"],
    description:
      "Max Kutchhi Jeera is a refreshing traditional soft drink made with the authentic taste of aromatic jeera. Perfectly balanced and soothing, it offers a cooling, digestive-friendly refreshment for any time of the day.",
    image: "/images/products/kutchhi-jeera.png",
    ingredients: ["Carbonated water"],
    notes: ["Contains permitted natural colour"],
    accent: "#111111",
  },

  {
    slug: "frutico",
    name: "Max Frutico",
    brand: "max",
    category: "soft-drink",
    categoryLabel: "Soft Drinks",
    sizes: ["200 ml"],
    description:
      "Max Frutico is a rich and refreshing fruit-flavoured soft drink that delivers a bold burst of fruity goodness in every sip. Smooth, sweet, and perfectly fizzy, it's crafted to awaken your taste buds with a deliciously juicy flavour and long-lasting refreshment. A fun, flavour-packed drink that's perfect for any moment of the day.",
    image: "/images/products/frutico.png",
    accent: "#111111",
  },

  {
    slug: "mango",
    name: "Max Mango Drink",
    brand: "max",
    category: "soft-drink",
    categoryLabel: "Soft Drinks",
    sizes: ["200 ml"],
    description:
      "Max Mango is a refreshing mango-flavoured soft drink packed with the rich, juicy taste of ripe mangoes. Sweet, smooth, and delightfully fizzy, it brings a burst of tropical freshness in every sip.",
    image: "/images/products/mango.png",
    accent: "#111111",
  },

  {
    slug: "limbu-soda",
    name: "Max Limbu Soda",
    brand: "max",
    category: "soda",
    categoryLabel: "Soda Water",
    sizes: ["200 ml"],
    description:
      "Max Limbu Soda is a refreshing lemon-lime flavoured soft drink that delivers a perfect balance of tangy citrus and sparkling fizz. Crisp, zesty, and instantly energising, it quenches your thirst and refreshes your senses with every sip. Enjoy the sharp lemony punch and cool soda sparkle—perfect for hot days and anytime refreshment.",
    image: "/images/products/limbu-soda.png",
    accent: "#111111",
  },

  {
    slug: "pineapple",
    name: "Max Pineapple",
    brand: "max",
    category: "juice",
    categoryLabel: "Juice",
    sizes: ["200 ml"],
    description:
      "Max Pineapple is a pineapple-flavoured beverage from Max Soft Drinks & Juices, available in 200 ml.",
    image: "/images/products/pineapple.png",
    accent: "#111111",
  },
];

// --------------------------------------------------
// HELPER FUNCTIONS
// --------------------------------------------------

export function getProduct(slug: string) {
  return products.find((product) => product.slug === slug);
}

export function getProductsByBrand(brand: BrandKey) {
  return products.filter((product) => product.brand === brand);
}

export const maxCategories = [
  "All",
  "Soft Drinks",
  "Juice",
  "Soda Water",
] as const;
