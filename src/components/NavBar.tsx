"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useCart } from "@/store/useCart";
import {
  ShoppingBag,
  PhoneCall,
  Menu,
  X,
  Sparkles,
  Home,
  Store,
  Briefcase,
  Palette,
} from "lucide-react";

export default function NavBar() {
  const items = useCart((state) => state.items);
  const totalQuantity = items.reduce((acc, item) => acc + item.quantity, 0);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const pathname = usePathname();

  const links = [
    { name: "Home", href: "/", icon: Home },
    { name: "Products", href: "/products", icon: Store },
    { name: "Services", href: "/services", icon: Briefcase },
    { name: "Showroom", href: "/portfolio", icon: Palette },
  ];

  const isLinkActive = (href: string) => {
    if (href === "/") return pathname === "/";
    return pathname.startsWith(href);
  };

  return (
    <header className="sticky top-0 z-50 w-full px-3 sm:px-6 pt-3 pb-2 pointer-events-none">
      {/* Floating White Navigation Pill */}
      <div className="max-w-7xl mx-auto pointer-events-auto bg-white/90 backdrop-blur-2xl border border-indigo-100/90 shadow-[0_14px_40px_-14px_rgba(30,27,122,0.16)] rounded-2xl sm:rounded-full px-3.5 sm:px-5 py-2.5 flex items-center justify-between gap-3">
        {/* Brand Monogram */}
        <Link href="/" className="flex items-center gap-2.5 group shrink-0">
          <div className="relative w-10 h-10 rounded-xl sm:rounded-full bg-gradient-to-br from-[#1E1B7A] via-[#3730A3] to-[#6D28D9] flex items-center justify-center shadow-md shadow-indigo-900/20 group-hover:scale-105 transition-transform duration-300">
            <span className="font-black text-xs tracking-tight text-white">CAL</span>
            <span className="absolute -top-0.5 -right-0.5 w-3 h-3 rounded-full bg-[#FF6B1A] border-2 border-white" />
          </div>
          <div className="flex flex-col">
            <span className="font-extrabold tracking-tight text-xs sm:text-sm text-[#1E1B7A] leading-tight">
              Constant A. Liberty
            </span>
            <span className="text-[9px] font-bold tracking-widest text-[#FF6B1A] uppercase flex items-center gap-1">
              <Sparkles className="w-2.5 h-2.5" /> Hohoe Hub
            </span>
          </div>
        </Link>

        {/* Desktop Centered Pill Menu */}
        <nav className="hidden md:flex items-center gap-1 bg-slate-100/80 p-1 rounded-full border border-slate-200/70">
          {links.map((link) => {
            const active = isLinkActive(link.href);
            const Icon = link.icon;
            return (
              <Link
                key={link.href}
                href={link.href}
                className={`flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-bold transition-all duration-200 ${
                  active
                    ? "bg-[#1E1B7A] text-white shadow-md shadow-indigo-900/20"
                    : "text-slate-600 hover:text-[#1E1B7A] hover:bg-white/80"
                }`}
              >
                <Icon className={`w-3.5 h-3.5 ${active ? "text-[#FF6B1A]" : "text-slate-400"}`} />
                <span>{link.name}</span>
              </Link>
            );
          })}
        </nav>

        {/* Right Controls */}
        <div className="flex items-center gap-2 shrink-0">
          {/* WhatsApp Quick Pill */}
          <a
            href="https://wa.me/233544208963"
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-1.5 bg-emerald-50 hover:bg-emerald-500 text-emerald-700 hover:text-white border border-emerald-200/80 font-bold text-xs px-3 py-2 rounded-full transition-all duration-200 btn-press"
          >
            <PhoneCall className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">WhatsApp</span>
          </a>

          {/* Cart Pill */}
          <Link
            href="/checkout"
            className="relative flex items-center gap-2 bg-gradient-to-r from-[#FF6B1A] to-[#F59E0B] text-white font-extrabold text-xs px-3.5 py-2 rounded-full shadow-md shadow-orange-500/25 hover:shadow-lg hover:shadow-orange-500/35 hover:scale-105 active:scale-95 transition-all duration-200"
          >
            <ShoppingBag className="w-3.5 h-3.5 stroke-[2.5]" />
            <span className="hidden sm:inline">Cart</span>
            <span
              key={totalQuantity}
              className="bg-white text-[#FF6B1A] min-w-[20px] h-5 px-1 rounded-full flex items-center justify-center font-mono text-[11px] font-black shadow-sm animate-badge-pop"
            >
              {totalQuantity}
            </span>
          </Link>

          {/* Mobile Drawer Toggle */}
          <button
            type="button"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="md:hidden p-2 rounded-full bg-slate-100 hover:bg-indigo-50 text-[#1E1B7A] transition"
            aria-label="Toggle Navigation Menu"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Floating Dropdown Menu */}
      {mobileMenuOpen && (
        <div className="md:hidden max-w-7xl mx-auto mt-2 pointer-events-auto bg-white/95 backdrop-blur-2xl border border-indigo-100 rounded-3xl p-3 shadow-2xl animate-scale-in">
          <nav className="grid grid-cols-2 gap-2">
            {links.map((link) => {
              const active = isLinkActive(link.href);
              const Icon = link.icon;
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={() => setMobileMenuOpen(false)}
                  className={`flex items-center gap-2.5 py-3 px-4 rounded-2xl text-xs font-extrabold transition ${
                    active
                      ? "bg-[#1E1B7A] text-white shadow-md"
                      : "bg-slate-50 text-slate-700 hover:bg-indigo-50 hover:text-[#1E1B7A]"
                  }`}
                >
                  <Icon className={`w-4 h-4 ${active ? "text-[#FF6B1A]" : "text-indigo-500"}`} />
                  <span>{link.name}</span>
                </Link>
              );
            })}
          </nav>
        </div>
      )}
    </header>
  );
}
