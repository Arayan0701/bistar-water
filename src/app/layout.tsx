
import type { Metadata } from "next";
import { Fredoka } from "next/font/google";
import "./globals.css";
import { SiteShell } from "@/components/layout/SiteShell";

const fredoka = Fredoka({
  variable: "--font-fredoka",
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700"],
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL("https://bistarwater.com"),

  title: {
    default: "Bistar Water | Pure & Premium Drinking Water",
    template: "%s | Bistar Water",
  },

  description:
    "Discover Bistar Water, Rewake Premium Water and our refreshing beverage range. Quality packaged drinking water from Bistar Beverages Pvt. Ltd., Rajkot, Gujarat.",

  keywords: [
    "Bistar Water",
    "Bistar Beverages Pvt Ltd",
    "Packaged Drinking Water",
    "Premium Drinking Water",
    "Rewake Premium Water",
    "Bistar Products",
    "Drinking Water Company in Gujarat",
    "Water Manufacturer in Rajkot",
    "Gujarat Beverage Company",
  ],

  authors: [{ name: "Bistar Beverages Pvt. Ltd." }],

  openGraph: {
    title: "Bistar Water | Pure & Premium Drinking Water",
    description:
      "Explore Bistar Water, Rewake Premium Water and our beverage collection. A Bistar Beverages brand from Gujarat.",
    url: "https://bistarwater.com",
    siteName: "Bistar Water",
    locale: "en_IN",
    type: "website",
  },

  twitter: {
    card: "summary_large_image",
    title: "Bistar Water | Pure & Premium Drinking Water",
    description:
      "Discover Bistar Water and Rewake Premium Water by Bistar Beverages Pvt. Ltd.",
  },

  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
    },
  },

  icons: {
    icon: [
      { url: "/icon.png", type: "image/png" },
      { url: "/favicon.ico", sizes: "any" },
    ],
    apple: [{ url: "/icon.png" }],
    shortcut: ["/favicon.ico"],
  },

  alternates: {
    canonical: "/",
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${fredoka.variable} h-full antialiased`}
      data-scroll-behavior="smooth"
      suppressHydrationWarning
    >
      <body className="flex min-h-full flex-col bg-paper text-ink">
        <a className="skip-link focus-ring" href="#main">
          Skip to content
        </a>

        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              "@context": "https://schema.org",
              "@type": "Organization",
              name: "Bistar Beverages Pvt. Ltd.",
              alternateName: "Bistar Water",
              url: "https://bistarwater.com",
              logo: "https://bistarwater.com/icon.png",
              email: "info@bistarwater.com",
              telephone: "+91-97147-99001",
              address: {
                "@type": "PostalAddress",
                streetAddress:
                  "LS 1012, Plot No.1, Lotus Park, village-Chibhda, Ta. Lodhika",
                addressLocality: "Rajkot",
                addressRegion: "Gujarat",
                postalCode: "360035",
                addressCountry: "IN",
              },
            }),
          }}
        />

        <SiteShell>{children}</SiteShell>
      </body>
    </html>
  );
}
