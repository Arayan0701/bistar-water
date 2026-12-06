import type { Metadata } from "next";
import { Fredoka } from "next/font/google";
import "./globals.css";
import { SiteShell } from "@/components/layout/SiteShell";

const fredoka = Fredoka({
  variable: "--font-fredoka",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

export const metadata: Metadata = {
  metadataBase: new URL("https://bistarwater.com"),
  title: {
    default: "Bistar Water",
    template: "%s – Bistar Water",
  },
  description:
    "Experience the purity of Bistar Water with advanced filtration, trusted quality, and refreshing hydration crafted for every lifestyle. Rewake premium water and Max Beverages from Bistar Beverages Pvt. Ltd., Rajkot.",
  keywords: [
    "Bistar Water",
    "Rewake",
    "Max Beverages",
    "packaged drinking water",
    "Rajkot",
    "Gujarat",
  ],
  openGraph: {
    title: "Bistar Water",
    description:
      "Premium packaged drinking water, Rewake, and Max Beverages from Bistar Beverages Pvt. Ltd.",
    url: "https://bistarwater.com",
    siteName: "Bistar Water",
    type: "website",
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
              url: "https://bistarwater.com",
              email: "info@bistarwater.com",
              telephone: "+91-97147-99001",
              address: {
                "@type": "PostalAddress",
                streetAddress: "LS 1012, Plot No.1, Lotus Park, village-Chibhda, Ta. Lodhika",
                addressLocality: "Rajkot",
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
