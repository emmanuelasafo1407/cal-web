"use client";

import { usePathname } from "next/navigation";
import NavBar from "@/components/NavBar";
import Link from "next/link";
import { MapPin, PhoneCall, MessageCircle } from "lucide-react";

export default function LayoutWrapper({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const isAdminRoute = pathname.startsWith("/admin");

  return (
    <>
      {!isAdminRoute && <NavBar />}
      <main className="grow">{children}</main>
      {!isAdminRoute && (
        <footer className="bg-[#F8FAFC] border-t border-slate-200 pt-12 pb-8 px-4 sm:px-6 text-slate-600">
          <div className="max-w-7xl mx-auto grid sm:grid-cols-2 lg:grid-cols-4 gap-8">
            <div className="sm:col-span-2 lg:col-span-1 space-y-2.5">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-[#1E1B7A] flex items-center justify-center text-white font-black text-xs">
                  CAL
                </div>
                <div>
                  <h4 className="font-extrabold text-sm text-[#1E1B7A]">
                    Constant A. Liberty Ventures
                  </h4>
                  <p className="text-[11px] font-semibold text-[#FF6B1A]">
                    We serve you with greatness
                  </p>
                </div>
              </div>
              <p className="text-xs leading-relaxed text-slate-500">
                Phones, accessories, custom jerseys, Fidelity Bank agent services, Mobile Money, WAEC checkers, and graphic design in Hohoe.
              </p>
            </div>

            <div className="space-y-2.5">
              <h4 className="text-xs font-extrabold uppercase tracking-wider text-[#1E1B7A]">
                Quick Links
              </h4>
              <ul className="space-y-2 text-xs font-semibold">
                <li>
                  <Link href="/products" className="hover:text-[#FF6B1A] transition">
                    Products
                  </Link>
                </li>
                <li>
                  <Link href="/services" className="hover:text-[#FF6B1A] transition">
                    Services
                  </Link>
                </li>
                <li>
                  <Link href="/portfolio" className="hover:text-[#FF6B1A] transition">
                    Showroom
                  </Link>
                </li>
                <li>
                  <Link href="/checkout" className="hover:text-[#FF6B1A] transition">
                    Cart &amp; Checkout
                  </Link>
                </li>
              </ul>
            </div>

            <div className="space-y-2.5">
              <h4 className="text-xs font-extrabold uppercase tracking-wider text-[#1E1B7A]">
                Shop Location
              </h4>
              <div className="floating-card rounded-2xl p-4 space-y-1">
                <p className="text-xs font-bold text-[#1E1B7A] flex items-center gap-1.5">
                  <MapPin className="w-3.5 h-3.5 text-[#FF6B1A] shrink-0" />
                  Off Likpe Road Bungalow
                </p>
                <p className="text-[11px] text-slate-500 pl-5">Hohoe, Volta Region</p>
              </div>
            </div>

            <div className="space-y-2.5">
              <h4 className="text-xs font-extrabold uppercase tracking-wider text-[#1E1B7A]">
                Contact Us
              </h4>
              <div className="floating-card rounded-2xl p-4 space-y-3">
                <a
                  href="tel:0544208963"
                  className="floating-chip inline-flex items-center gap-2 text-sm font-mono font-black text-[#1E1B7A] hover:text-[#FF6B1A] px-3.5 py-2"
                >
                  <PhoneCall className="w-4 h-4 text-[#FF6B1A]" />
                  <span>0544208963</span>
                </a>
                <div>
                  <a
                    href="https://wa.me/233544208963"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold px-4 py-2.5 rounded-xl shadow-xs transition"
                  >
                    <MessageCircle className="w-3.5 h-3.5" /> Chat on WhatsApp
                  </a>
                </div>
              </div>
            </div>
          </div>

          <div className="max-w-7xl mx-auto mt-10 pt-6 border-t border-slate-200 text-center text-[11px] text-slate-400">
            &copy; {new Date().getFullYear()} Constant A. Liberty Ventures. All Rights Reserved.
          </div>
        </footer>
      )}
    </>
  );
}
