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
  Home,
  Store,
  Briefcase,
  Image as ImageIcon,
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
    { name: "Showroom", href: "/portfolio", icon: ImageIcon },
  ];

  const isLinkActive = (href: string) => {
    if (href === "/") return pathname === "/";
    return pathname.startsWith(href);
  };

  return (
    <header className="sticky top-0 z-50 w-full bg-white border-b border-slate-200/80 shadow-xs">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 sm:h-18 flex items-center justify-between gap-3">
        {/* Brand Logo Card */}
        <Link href="/" className="flex items-center gap-2.5 shrink-0">
          <div className="w-9 h-9 rounded-xl bg-[#1E1B7A] flex items-center justify-center text-white font-black text-xs shadow-sm">
            CAL
          </div>
          <div className="flex flex-col">
            <span className="font-extrabold tracking-tight text-xs sm:text-sm text-[#1E1B7A] leading-tight">
              Constant A. Liberty
            </span>
            <span className="text-[10px] font-bold text-[#FF6B1A]">
              Hohoe Ventures
            </span>
          </div>
        </Link>

        {/* Desktop Floating Navigation Cards */}
        <nav className="hidden md:flex items-center gap-2">
          {links.map((link) => {
            const active = isLinkActive(link.href);
            return (
              <Link
                key={link.href}
                href={link.href}
                className={`px-4 py-2 rounded-xl text-xs font-bold transition ${
                  active
                    ? "bg-[#1E1B7A] text-white shadow-[0_6px_16px_-6px_rgba(30,27,122,0.45)]"
                    : "floating-chip text-slate-700 hover:text-[#1E1B7A]"
                }`}
              >
                {link.name}
              </Link>
            );
          })}
        </nav>

        {/* Right Controls: Crisp Floating Cards */}
        <div className="flex items-center gap-2 shrink-0">
          <a
            href="https://wa.me/233544208963"
            target="_blank"
            rel="noopener noreferrer"
            className="floating-chip flex items-center gap-1.5 text-emerald-700 hover:bg-emerald-600 hover:text-white font-bold text-xs px-3 py-2 btn-press"
            aria-label="WhatsApp"
          >
            <PhoneCall className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">WhatsApp</span>
          </a>

          <Link
            href="/checkout"
            className="floating-chip flex items-center gap-2 text-[#1E1B7A] hover:border-[#FF6B1A] font-bold text-xs px-3 py-2 btn-press"
          >
            <ShoppingBag className="w-3.5 h-3.5 text-[#FF6B1A]" />
            <span className="hidden sm:inline">Cart</span>
            <span
              key={totalQuantity}
              className="bg-[#FF6B1A] text-white min-w-[20px] h-5 px-1.5 rounded-lg flex items-center justify-center font-mono text-[11px] font-black animate-badge-pop"
            >
              {totalQuantity}
            </span>
          </Link>

          <button
            type="button"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="md:hidden floating-chip p-2 text-[#1E1B7A]"
            aria-label="Open menu"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Floating Menu Cards */}
      {mobileMenuOpen && (
        <div className="md:hidden bg-white border-t border-slate-100 px-4 py-3 shadow-lg animate-fade-in">
          <nav className="grid grid-cols-2 gap-2.5">
            {links.map((link) => {
              const active = isLinkActive(link.href);
              const Icon = link.icon;
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={() => setMobileMenuOpen(false)}
                  className={`flex items-center gap-2 py-2.5 px-3.5 rounded-xl text-xs font-bold transition ${
                    active
                      ? "bg-[#1E1B7A] text-white shadow-sm"
                      : "floating-chip text-slate-700"
                  }`}
                >
                  <Icon className="w-4 h-4" />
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
