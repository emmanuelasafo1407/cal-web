"use client";

import { usePathname } from "next/navigation";
import NavBar from "@/components/NavBar";
import Link from "next/link";
import { MapPin, PhoneCall, MessageCircle, Sparkles } from "lucide-react";

export default function LayoutWrapper({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const isAdminRoute = pathname.startsWith("/admin");

  return (
    <>
      {!isAdminRoute && <NavBar />}
      <main className="grow">{children}</main>
      {!isAdminRoute && (
        <footer className="bg-white border-t border-slate-200/80 pt-14 pb-10 px-4 sm:px-6 text-slate-600">
          <div className="max-w-7xl mx-auto grid sm:grid-cols-2 lg:grid-cols-4 gap-8">
            {/* Brand Card */}
            <div className="sm:col-span-2 lg:col-span-1 space-y-3">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-[#1E1B7A] to-[#6D28D9] flex items-center justify-center text-white font-black text-xs shadow-sm">
                  CAL
                </div>
                <div>
                  <h4 className="font-extrabold text-sm text-[#1E1B7A]">
                    Constant A. Liberty Vent.
                  </h4>
                  <p className="text-[10px] font-bold uppercase tracking-widest text-[#FF6B1A]">
                    We Serve You With Greatness
                  </p>
                </div>
              </div>
              <p className="text-xs leading-relaxed text-slate-500">
                Your trusted one-stop hub in Hohoe for Fidelity agency banking, Mobile Money, phones &amp; accessories, custom jerseys, and visual graphics.
              </p>
            </div>

            {/* Quick Navigation */}
            <div className="space-y-3">
              <h4 className="text-xs font-extrabold uppercase tracking-wider text-[#1E1B7A]">
                Explore Store
              </h4>
              <ul className="space-y-2 text-xs font-semibold">
                <li>
                  <Link href="/products" className="hover:text-[#FF6B1A] transition">
                    All Products &amp; Jerseys
                  </Link>
                </li>
                <li>
                  <Link href="/services" className="hover:text-[#FF6B1A] transition">
                    Fidelity Bank &amp; MoMo Services
                  </Link>
                </li>
                <li>
                  <Link href="/portfolio" className="hover:text-[#FF6B1A] transition">
                    Graphics &amp; Skins Showroom
                  </Link>
                </li>
                <li>
                  <Link href="/checkout" className="hover:text-[#FF6B1A] transition">
                    View Your Cart
                  </Link>
                </li>
              </ul>
            </div>

            {/* Location Card */}
            <div className="space-y-3">
              <h4 className="text-xs font-extrabold uppercase tracking-wider text-[#1E1B7A]">
                Visit Our Shop
              </h4>
              <div className="bg-slate-50 border border-slate-200/70 rounded-2xl p-3.5 space-y-1.5">
                <p className="text-xs font-bold text-[#1E1B7A] flex items-center gap-1.5">
                  <MapPin className="w-3.5 h-3.5 text-[#FF6B1A] shrink-0" />
                  Off Likpe Road Bungalow
                </p>
                <p className="text-[11px] text-slate-500 pl-5">Hohoe, Volta Region &bull; Ghana</p>
              </div>
            </div>

            {/* Contact Pill */}
            <div className="space-y-3">
              <h4 className="text-xs font-extrabold uppercase tracking-wider text-[#1E1B7A]">
                Direct Support
              </h4>
              <div className="bg-gradient-to-br from-[#FFF3EC] to-[#FEF3C7] border border-orange-200/70 rounded-2xl p-4 space-y-2.5">
                <a
                  href="tel:0544208963"
                  className="flex items-center gap-2 text-sm font-mono font-black text-[#1E1B7A] hover:text-[#FF6B1A] transition"
                >
                  <PhoneCall className="w-4 h-4 text-[#FF6B1A]" />
                  0544208963
                </a>
                <a
                  href="https://wa.me/233544208963"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 bg-[#059669] hover:bg-emerald-700 text-white text-[11px] font-bold px-3.5 py-2 rounded-full shadow-sm transition btn-press"
                >
                  <MessageCircle className="w-3.5 h-3.5" /> Chat on WhatsApp
                </a>
              </div>
            </div>
          </div>

          <div className="max-w-7xl mx-auto mt-10 pt-6 border-t border-slate-100 flex flex-col sm:flex-row items-center justify-between gap-2 text-[11px] text-slate-400">
            <p>&copy; {new Date().getFullYear()} Constant A. Liberty Ventures. All Rights Reserved.</p>
            <p className="flex items-center gap-1 font-medium text-slate-500">
              <Sparkles className="w-3 h-3 text-[#FF6B1A]" /> Quality Tech, Banking &amp; Custom Designs
            </p>
          </div>
        </footer>
      )}
    </>
  );
}
