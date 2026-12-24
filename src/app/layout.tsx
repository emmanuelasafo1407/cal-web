import type { Metadata } from "next";
import { Plus_Jakarta_Sans } from "next/font/google";
import LayoutWrapper from "@/components/LayoutWrapper";
import Script from "next/script";
import "./globals.css";
import { CartProvider } from "@/context/CartContext";

const jakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
});

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://calventures.com";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "Constant A. Liberty Ventures | Store, Banking & MoMo Hub in Hohoe",
    template: "%s | Constant A. Liberty Ventures",
  },
  description:
    "Shop phones, chargers, LED bulbs, and custom-printed football jerseys in Hohoe, Ghana. Official Fidelity Bank Agent, Mobile Money (MTN, Telecel, AT), Data/AFA bundles, WAEC Result Checkers, Laptop Skins & Graphic Design.",
  keywords: [
    "Constant A. Liberty Ventures",
    "Constant Liberty Hohoe",
    "Phones in Hohoe",
    "Custom Jerseys Ghana",
    "Fidelity Bank Agent Hohoe",
    "Mobile Money Hohoe",
    "WAEC Result Checker Ghana",
    "Laptop Skins Hohoe",
    "Graphic Design Hohoe",
  ],
  icons: {
    icon: "/logo.jpeg",
    apple: "/logo.jpeg",
  },
  openGraph: {
    type: "website",
    locale: "en_GH",
    url: siteUrl,
    siteName: "Constant A. Liberty Ventures",
    title: "Constant A. Liberty Ventures | Phones, Custom Jerseys, Banking & MoMo",
    description:
      "Your trusted store in Hohoe for phones, accessories, custom jerseys, Fidelity Bank services, Mobile Money, WAEC checkers, and graphic design.",
    images: [
      {
        url: "/flyer.jpeg",
        width: 1200,
        height: 630,
        alt: "Constant A. Liberty Ventures - Hohoe",
      },
    ],
  },
  robots: {
    index: true,
    follow: true,
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body
        className={`${jakarta.className} min-h-screen flex flex-col bg-white text-slate-900 antialiased selection:bg-[#FF6B1A]/20 selection:text-[#1E1B7A]`}
      >
        <CartProvider>
          <LayoutWrapper>{children}</LayoutWrapper>
        </CartProvider>

        {/* Cloudinary global upload script */}
        <Script
          src="https://upload-widget.cloudinary.com/global/all.js"
          strategy="lazyOnload"
        />
      </body>
    </html>
  );
}
