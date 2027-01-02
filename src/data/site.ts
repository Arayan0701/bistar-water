export const site = {
  name: "Bistar Water",
  legalName: "Bistar Beverages Pvt. Ltd.",
  maxLegalName: "Max Beverages Pvt. Ltd.",
  url: "https://bistarwater.com",
  email: "info@bistarwater.com",
  phones: [
    { display: "+91 97147 99001", href: "tel:+919714799001" },
    { display: "+91 97125 99001", href: "tel:+919712599001" },
  ],
  hours: {
    primary: "Mon - Sun : 9AM - 6PM",
    note: "Wednesday Closed",
  },
  units: [
    {
      name: "Unit 1",
      address:
        "LS 1012, Plot No.1, Lotus Park, village-Chibhda, Ta. Lodhika, Dist. Rajkot - 360035",
    },
    {
      name: "Unit 2",
      address:
        "Maruti Krupa, B/h Trimurti Tower, Mahadev Vadi Main Road, Laxminagar Main Road, Rajkot - 360004",
    },
  ],
  footerAddress: "Plot No 1, Lotus Industrial Park, Chibhda, Rajkot-360035",
  social: {
    facebook: "https://www.facebook.com/share/1FwHLZ9VdW/?mibextid=wwXIfr",
    instagram: "https://www.instagram.com/bistar_water?igsh=N2hyZDA4b3BubnB0&utm_source=qr",
    linkedin: "https://in.linkedin.com/company/bistar-beverages-pvt-ltd",
    youtube: "https://www.youtube.com/shorts/8DDFFvUvxms?feature=share",
  },
  indiaMart:
    "https://www.indiamart.com/proddetail/bistar-packaged-drinking-water-200ml-square-22121263488.html",
  certificationsOnPack: ["FSSAI", "ISI IS 14543"],
} as const;

export const nav = [] as const;
//export const nav = [
 // { href: "/", label: "Home" },
  {
  //  href: "/products",
   // label: "Products",
//    children: [
     // { href: "/products/bistar", label: "Bistar" },
      //{ href: "/products/bistar-pro", label: "Bistar Pro" },
  //    { href: "/products/rewake", label: "Rewake" },
   //   { href: "/products/rewake-luxe", label: "Rewake Luxe" },

      // { href: "/products/max", label: "Max" },

    ],
  },
  //{ href: "/about", label: "About Us" },
  //{ href: "/team", label: "Our Team" },
 // { href: "/media", label: "Media & Awards" },
 // { href: "/legal", label: "Legal" },
  // { href: "/contact", label: "Contact" },
  // { href: "/team", label: "Our Team" }
//] as const;

/** Verified company scale figures for homepage counters. Do not invent values. */
export const scaleStats = [
  { value: 26, suffix: "+", label: "Years of Experience" },
  { value: 650000, suffix: "+", label: "Bottles Production Capacity Per Day" },
  { value: 25000, suffix: "+", label: "Retail Counters" },
  { value: 250, suffix: "+", label: "Distributors" },
  { value: 150, suffix: "+", label: "HORECA Clients" },
] as const;

export const homeHero = [
  {
    kicker: "Packaged drinking water",
    title: "Bistar - Pure water for everyday life.",
    copy: "Experience the purity of Bistar Water with advanced filtration, trusted quality, and refreshing hydration crafted for every lifestyle.",
    brand: "bistar" as const,
    href: "/products/bistar",
    cta: "View Bistar",
    accent: "#d80880",
    products: ["/images/products/bistar-normal.png"],
  },
  {
    kicker: "Premium Drinking Water",
    title: "Bistar Pro — pure, elevated.",
    copy: "Crafted for elevated everyday hydration with balanced minerals, crisp taste, and refined packaging.",
    brand: "bistar pro" as const,
    href: "/products/bistar",
    cta: "View Bistar Pro",
    accent: "#d80880",
    products: ["/images/products/bistar-premium.png"],
  },
  {
    kicker: "Signature hydration",
    title: "Rewake — quietly premium.",
    copy: "Elevate hospitality and everyday wellness with Rewake, crafted for purity, elegance, and a refreshing drinking experience.",
    brand: "rewake" as const,
    href: "/products/rewake",
    cta: "View Rewake",
    accent: "#00a858",
    products: ["/images/products/rewake-hero.png"],
  },
] as const;

export const trustedClaims = [
  {
    title: "Maximum Purity",
    copy: "Pure, clean water refined for clarity and freshness in every sip.",
  },
  {
    title: "Chlorine Free",
    copy: "Free from chlorine and chemicals for a smooth, natural taste.",
  },
  {
    title: "5 Steps Filtration",
    copy: "Advanced multi-step filtration ensuring safe, clean, great-tasting water.",
  },
  {
    title: "Healthy Water",
    copy: "Clean hydration designed to support your everyday wellness.",
  },
];

export const aboutHome = {
  kicker: "About Bistar",
  title: "Healthy Water for Healthy Life.",
  copy: "Pure, refreshing water crafted through advanced filtration to ensure exceptional taste and safety. Every bottle of Bistar Water is designed to deliver consistent quality, supporting your daily hydration with clarity, balance, and trust. Experience water the way it’s meant to be—clean, smooth, and revitalizing.",
  points: [
    "Export Quality",
    "Reliable, Expert Service",
    "Laboratory Water Analysis",
    "Health and Safety",
    "Quality Packaging",
    "Emergency Delivery",
    "Improve Taste and Quality",
  ],
};

export const rewakeHome = {
  kicker: "Premium Lineup",
  title: "Premium Rewake Water Bottle By Bistar",
  features: [
    {
      title: "Commercial Use",
      copy: "Ideal for offices, events, and bulk supply with consistent quality.",
    },
    {
      title: "Premium Feel",
      copy: "Sleek design and smooth finish for a refined drinking experience.",
    },
    {
      title: "Multiple Size Options",
      copy: "Available in various sizes to suit every need and occasion.",
    },
    {
      title: "Best in Class",
      copy: "Top-tier quality delivering pure, safe, and refreshing water.",
    },
  ],
};

export const delivery = {
  kicker: "Delivery Process",
  title: "Here's how it works",
  copy: "Effortless ordering and reliable delivery ensure you always have fresh, clean water when you need it. Bistar Water makes hydration simple, convenient, and consistent every day.",
  steps: [
    {
      title: "Build Your Order",
      copy: "Choose your preferred size and quantity with ease.",
    },
    {
      title: "Get it Delivered",
      copy: "Fast, reliable delivery straight to your doorstep.",
    },
    {
      title: "Try Something New",
      copy: "Enjoy pure, refreshing water crafted for your lifestyle.",
    },
  ],
};

export const whyBistar = {
  kicker: "Why Bistar",
  title: "Why Client Choose Bistar",
  copy: "Premium quality water crafted for purity, taste, and reliability—trusted for everyday hydration and modern lifestyles.",
  items: [
    {
      title: "Healthy Composition",
      copy: "Balanced minerals for safe and healthy hydration.",
    },
    {
      title: "5 Step Filtration",
      copy: "Advanced filtration ensuring clean and safe water.",
    },
    {
      title: "Quick & Fast Delivery",
      copy: "Fast, reliable delivery whenever you need it.",
    },
    {
      title: "Cost Efficiency",
      copy: "Premium quality water at an affordable price.",
    },
    {
      title: "Chlorine Free Water",
      copy: "Free from chlorine for a natural, fresh taste.",
    },
    {
      title: "Mineralized Water",
      copy: "Enriched with essential minerals for better taste.",
    },
    {
      title: "Softening Solution",
      copy: "Reduces hardness for smoother, cleaner water.",
    },
  ],
};

export const exportBlock = {
  title: "Trusted by millions across the globe.",
  copy: "Bistar Water delivers internationally trusted quality standards with advanced purification, premium packaging, and consistent freshness—ensuring every bottle meets export-grade excellence.",
  badge: "Hundred Percent Export Quality Guaranteed",
  ctaTitle: "Ready To Get Our Premium Water Delivery Service.",
  ctaCopy:
    "Bistar Water supplies premium-quality water across India with reliable delivery services and is proudly exported to 5+ countries worldwide.",
  uses: ["Wholesale Use", "Retail Use"],
};

export const quoteForm = {
  kicker: "Contact Form",
  title: "Get a Free Quote.",
  copy: "Get in touch with Bistar Water for premium bottled water solutions tailored to your home, business, or commercial needs with reliable service and quality assurance.",
};

export const aboutPage = {
  title: "About Us",
  heading: "Committed to Pure, Safe & Healthy Hydration.",
  p1: "Bistar Water is dedicated to delivering premium-quality packaged drinking water through advanced purification and strict quality standards. Every bottle is crafted to ensure purity, freshness, and a refreshing taste you can trust every day.",
  p2: "With reliable supply across India and exports to multiple countries, Bistar Water stands for consistency, safety, and excellence in hydration for homes, businesses, and communities.",
  rewakeTitle: "Experience Premium Hydration with Rewake Water.",
  rewakeFeatures: [
    {
      title: "Pure Premium Quality",
      copy: "Crafted with advanced purification for a smooth, refreshing taste in every sip.",
    },
    {
      title: "Modern Lifestyle Choice",
      copy: "Elegant packaging and premium quality designed for today’s refined lifestyle.",
    },
  ],
  teamHeading: "What makes bistar water bistar? Meet The Team!",
  quote:
    "Pure water is more than a necessity—it's the foundation of a healthier, stronger, and more fulfilling life. Every bottle of Bistar Water reflects our commitment to that promise.",
};

export const companyOverview = {
  headline: "Quenching thirsts with 25+ years of refreshment mastery.",
  location: "We are a leading packaged drinking beverage company based in Gujarat.",
  range:
    "Our exceptional product range includes mineral water, alkaline water, premium segment water, carbonated beverages, non-carbonated juices, soda, and custom packaging solutions.",
  quality:
    "Serving a large customer base across Gujarat, our manufacturing processes, supply chain, and products adhere rigorously to hygiene norms and certifications. Trust and service are the cornerstones of our brand, as we have earned the loyalty of millions of customers.",
  close: "Experience the excellence that defines our refreshing beverages!",
};

export const qualityUsps = [
  "121 quality checks",
  "11-stage purification process",
  "Zero discharge facility",
  "Green manufacturing",
] as const;

export const milestones = [
  { year: "1998", copy: "Beverage Business Journey Begins." },
  { year: "2004", copy: "Bistar Beverages Born with 40 Bottles Per minute plant." },
  { year: "2013", copy: "Bistar Beverages Boost Production capacity with 80 Bottle per minute." },
  { year: "2018", copy: "Bistar Beverages Boost Production capacity with 150 Bottle per minute." },
  { year: "2025", copy: "Bistar Beverages install new technology machine to Boost 400 Bottle per minute." },
];

export const rewakeBrand = {
  tagline: "PURE HYDRATION. PREMIUM EXPERIENCE.",
  narrative:
    "ReWake is more than just water. It’s a commitment to purity, wellness and a better tomorrow.",
  features: [
    "Pure & Safe Hydration",
    "Advanced Filtration",
    "Balanced pH",
    "Eco Friendly",
    "Health Conscious",
  ],
  pillars: [
    "Premium Quality",
    "Essential Minerals",
    "Refreshingly Pure",
    "Proudly Made in India",
    "Recyclable Packaging",
  ],
  business: [
    "Premium PET Packaging",
    "Advanced Purification",
    "Manufactured by Bistar Beverages",
    "Serving Across Gujarat",
    "Recyclable Packaging",
    "Custom Branding Available",
  ],
  uses: [
    "Corporate Excellence",
    "Cafés & Restaurants",
    "Hotels & Hospitality",
    "Weddings & Celebrations",
    "Events & Conferences",
    "Modern Retail",
  ],
};

export const footerCta = "Please Call Us to Take an Extraordinary Service";
