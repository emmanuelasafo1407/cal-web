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

export const metadata: Metadata = {
  title: "Constant A. Liberty Ventures | Store, Banking & Digital Hub",
  description:
    "Phones, accessories, custom jerseys, Fidelity Bank agent services, Mobile Money, WAEC checkers, and creative design in Hohoe.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className={`${jakarta.className} min-h-screen flex flex-col bg-white text-slate-900 antialiased selection:bg-[#FF6B1A]/20 selection:text-[#1E1B7A]`}>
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
