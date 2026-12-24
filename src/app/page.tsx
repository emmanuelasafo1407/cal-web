import Image from "next/image";
import Link from "next/link";
import { db } from "@/lib/db";
import { resolveProductImageUrl, getCategoryMeta } from "@/lib/productUtils";
import {
  ArrowRight,
  Sparkles,
  Smartphone,
  Shirt,
  Landmark,
  Wifi,
  GraduationCap,
  Palette,
  MapPin,
  PhoneCall,
  ShoppingBag,
  AlertTriangle,
} from "lucide-react";

export const revalidate = 0;

export default async function HomePage() {
  let featuredProducts: {
    id: string;
    title: string;
    description: string;
    price: number;
    category: string;
    stockQuantity: number;
    imageUrl: string;
    isCustomizable: boolean;
  }[] = [];

  try {
    const rawProducts = await db.product.findMany({
      take: 6,
      orderBy: { createdAt: "desc" },
    });

    featuredProducts = rawProducts.map((p) => ({
      id: p.id,
      title: p.title,
      description: p.description || "",
      price: Number(p.price),
      category: p.category,
      stockQuantity: p.stockQuantity,
      imageUrl: resolveProductImageUrl(p.imageUrls),
      isCustomizable: p.isCustomizable || p.category.toLowerCase() === "apparel",
    }));
  } catch (err) {
    console.error("HOME_FEATURED_PRODUCTS_ERROR:", err);
  }

  const categoryCards = [
    {
      title: "Phones & Gadgets",
      subtitle: "Smartphones, feature phones & speakers",
      href: "/products?category=hardware",
      icon: Smartphone,
      bg: "bg-sky-50/80 border-sky-100",
      iconBg: "bg-sky-500 text-white",
    },
    {
      title: "Custom Jerseys",
      subtitle: "Add your own Name & Number print",
      href: "/products?category=apparel",
      icon: Shirt,
      bg: "bg-orange-50/80 border-orange-100",
      iconBg: "bg-[#FF6B1A] text-white",
    },
    {
      title: "Fidelity Bank Agent",
      subtitle: "Instant account opening, deposit & transfer",
      href: "/services",
      icon: Landmark,
      bg: "bg-indigo-50/80 border-indigo-100",
      iconBg: "bg-[#1E1B7A] text-white",
    },
    {
      title: "MoMo & Data Bundles",
      subtitle: "MTN, Telecel & AT airtime + AFA bundles",
      href: "/services",
      icon: Wifi,
      bg: "bg-amber-50/80 border-amber-100",
      iconBg: "bg-amber-500 text-white",
    },
    {
      title: "WAEC Result Checkers",
      subtitle: "BECE, WASSCE & NOV/DEC instant vouchers",
      href: "/services",
      icon: GraduationCap,
      bg: "bg-emerald-50/80 border-emerald-100",
      iconBg: "bg-emerald-600 text-white",
    },
    {
      title: "Graphics & Laptop Skins",
      subtitle: "Flyers, branding, videos & vinyl decals",
      href: "/portfolio",
      icon: Palette,
      bg: "bg-violet-50/80 border-violet-100",
      iconBg: "bg-violet-600 text-white",
    },
  ];

  return (
    <div className="w-full bg-white text-slate-900 overflow-hidden">
      {/* HERO SECTION: Crisp White Canvas with Soft Floating Color Halos */}
      <section className="relative pt-8 sm:pt-14 pb-16 sm:pb-24 px-4 sm:px-6 bg-gradient-to-b from-white via-[#F8FAFF] to-white">
        {/* Soft Floating Pastel Orbs */}
        <div className="absolute -top-24 -left-24 w-96 h-96 bg-indigo-200/35 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute top-12 -right-24 w-96 h-96 bg-orange-200/35 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute bottom-0 left-1/3 w-72 h-72 bg-emerald-100/40 rounded-full blur-3xl pointer-events-none" />

        <div className="max-w-7xl mx-auto relative z-10 grid lg:grid-cols-12 gap-10 lg:gap-12 items-center">
          {/* Left Typography & Actions */}
          <div className="lg:col-span-6 space-y-6 animate-fade-in-up">
            <div className="inline-flex items-center gap-2 bg-white border border-indigo-100 shadow-sm px-4 py-1.5 rounded-full text-xs font-bold text-[#1E1B7A]">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse" />
              <span>Open Daily &bull; Off Likpe Road Bungalow, Hohoe</span>
            </div>

            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-black tracking-tight text-[#1E1B7A] leading-[1.08]">
              Shop Quality Gear,{" "}
              <span className="bg-gradient-to-r from-[#FF6B1A] via-[#F59E0B] to-[#6D28D9] bg-clip-text text-transparent">
                Bank &amp; Print
              </span>{" "}
              With Ease.
            </h1>

            <p className="text-slate-600 text-sm sm:text-base max-w-xl leading-relaxed font-medium">
              Phones, accessories, LED bulbs, custom-printed jerseys, visual graphics, Fidelity Bank agency services, Mobile Money, Data/AFA bundles &amp; WAEC checkers — all in one bright hub.
            </p>

            <div className="flex flex-wrap items-center gap-3.5 pt-1">
              <Link
                href="/products"
                className="inline-flex items-center gap-2 bg-[#1E1B7A] hover:bg-[#312E81] text-white font-extrabold text-xs sm:text-sm px-7 py-4 rounded-full shadow-[0_14px_30px_-8px_rgba(30,27,122,0.4)] hover:shadow-[0_18px_36px_-8px_rgba(30,27,122,0.5)] transition-all duration-300 btn-press"
              >
                <ShoppingBag className="w-4 h-4 text-[#FF6B1A]" />
                Shop Products
                <ArrowRight className="w-4 h-4" />
              </Link>

              <Link
                href="/services"
                className="inline-flex items-center gap-2 bg-[#FFF3EC] hover:bg-[#FF6B1A] text-[#FF6B1A] hover:text-white border border-orange-200 font-extrabold text-xs sm:text-sm px-7 py-4 rounded-full shadow-sm transition-all duration-300 btn-press"
              >
                <Sparkles className="w-4 h-4" />
                Explore Services
              </Link>
            </div>

            {/* Quick Trust Pills */}
            <div className="flex flex-wrap gap-2 pt-2">
              {[
                "Fidelity Bank Agent",
                "MTN • Telecel • AT MoMo",
                "Custom Jersey Printing",
                "Same-Day Hohoe Pickup",
              ].map((tag) => (
                <span
                  key={tag}
                  className="text-[11px] font-bold text-slate-600 bg-white border border-slate-200/80 shadow-xs px-3 py-1.5 rounded-full"
                >
                  ✓ {tag}
                </span>
              ))}
            </div>
          </div>

          {/* Right Floating Flyer Card Cluster */}
          <div className="lg:col-span-6 relative flex justify-center lg:justify-end animate-fade-in">
            <div className="relative w-full max-w-lg">
              {/* Top-Right Floating Pill */}
              <div className="hidden sm:flex absolute -top-5 -right-3 z-20 bg-white border border-emerald-100 shadow-[0_12px_30px_-6px_rgba(5,150,105,0.22)] rounded-2xl px-4 py-2.5 items-center gap-2.5 animate-float-slow">
                <div className="w-8 h-8 rounded-xl bg-emerald-500 text-white flex items-center justify-center font-black text-sm">
                  🏦
                </div>
                <div>
                  <p className="text-[10px] font-extrabold uppercase tracking-wider text-emerald-700">
                    Fidelity Agent
                  </p>
                  <p className="text-xs font-bold text-slate-800">Instant Bank Account</p>
                </div>
              </div>

              {/* Main Floating Flyer Showcase Card */}
              <div className="floating-card rounded-[28px] p-3.5 sm:p-5 bg-white animate-float">
                <div className="relative aspect-[16/9] w-full overflow-hidden rounded-2xl border border-slate-100 bg-slate-50">
                  <Image
                    src="/flyer.jpeg"
                    alt="Constant A. Liberty Ventures Official Flyer"
                    fill
                    className="object-cover"
                    priority
                  />
                </div>

                <div className="mt-4 flex flex-wrap items-center justify-between gap-3 px-1">
                  <div>
                    <span className="text-[10px] font-extrabold uppercase tracking-widest text-[#FF6B1A]">
                      Official Store Hub
                    </span>
                    <h3 className="text-sm font-black text-[#1E1B7A]">
                      Constant A. Liberty Ventures
                    </h3>
                    <p className="text-xs text-slate-500 flex items-center gap-1 mt-0.5">
                      <MapPin className="w-3.5 h-3.5 text-indigo-500" />
                      Off Likpe Road Bungalow &ndash; Hohoe
                    </p>
                  </div>

                  <a
                    href="tel:0544208963"
                    className="inline-flex items-center gap-1.5 bg-indigo-50 hover:bg-[#1E1B7A] text-[#1E1B7A] hover:text-white font-mono font-black text-xs px-4 py-2.5 rounded-full border border-indigo-100 transition"
                  >
                    <PhoneCall className="w-3.5 h-3.5" />
                    0544208963
                  </a>
                </div>
              </div>

              {/* Bottom-Left Floating Pill */}
              <div className="hidden sm:flex absolute -bottom-5 -left-4 z-20 bg-white border border-orange-100 shadow-[0_14px_32px_-8px_rgba(255,107,26,0.22)] rounded-2xl px-4 py-2.5 items-center gap-2.5">
                <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-[#FF6B1A] to-[#F59E0B] text-white flex items-center justify-center text-sm">
                  ⚽
                </div>
                <div>
                  <p className="text-[10px] font-extrabold uppercase tracking-wider text-[#FF6B1A]">
                    Custom Jerseys
                  </p>
                  <p className="text-xs font-bold text-slate-800">Name &amp; Number Printing</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* FLOATING CATEGORY BENTO SECTION */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-10 sm:py-14">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 mb-7">
          <div>
            <span className="text-[11px] font-extrabold uppercase tracking-widest text-[#FF6B1A]">
              Explore Everything
            </span>
            <h2 className="text-2xl sm:text-3xl font-black text-[#1E1B7A] tracking-tight mt-0.5">
              What Can We Help You With?
            </h2>
          </div>
          <Link
            href="/services"
            className="text-xs font-extrabold text-[#1E1B7A] hover:text-[#FF6B1A] inline-flex items-center gap-1 transition"
          >
            View All Services <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3.5 sm:gap-4">
          {categoryCards.map((cat) => {
            const Icon = cat.icon;
            return (
              <Link
                key={cat.title}
                href={cat.href}
                className={`rounded-3xl border p-4 sm:p-5 flex flex-col justify-between gap-4 shadow-sm hover:shadow-xl hover:-translate-y-1.5 transition-all duration-300 group ${cat.bg}`}
              >
                <div
                  className={`w-10 h-10 rounded-2xl flex items-center justify-center shadow-sm group-hover:scale-110 transition-transform duration-300 ${cat.iconBg}`}
                >
                  <Icon className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-xs sm:text-sm font-black text-[#1E1B7A] leading-snug">
                    {cat.title}
                  </h3>
                  <p className="text-[11px] text-slate-600 mt-1 line-clamp-2 leading-relaxed">
                    {cat.subtitle}
                  </p>
                </div>
              </Link>
            );
          })}
        </div>
      </section>

      {/* FEATURED PRODUCTS: CUTE 2-SIDED FLOATING GRID */}
      {featuredProducts.length > 0 && (
        <section className="bg-[#F8FAFC] py-14 sm:py-20 px-4 sm:px-6 border-y border-slate-100">
          <div className="max-w-7xl mx-auto space-y-8">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
              <div>
                <span className="inline-block text-[10px] font-extrabold uppercase tracking-widest text-violet-700 bg-violet-100/80 px-3 py-1 rounded-full">
                  Fresh In Store
                </span>
                <h2 className="text-2xl sm:text-4xl font-black text-[#1E1B7A] tracking-tight mt-2">
                  Popular Products
                </h2>
                <p className="text-xs sm:text-sm text-slate-500 mt-1">
                  Tap any item to view details, customize your jersey, or add straight to cart.
                </p>
              </div>
              <Link
                href="/products"
                className="inline-flex items-center gap-2 bg-white border border-indigo-100 text-[#1E1B7A] hover:bg-[#1E1B7A] hover:text-white font-extrabold text-xs px-5 py-3 rounded-full shadow-sm transition btn-press w-fit"
              >
                Browse Full Catalog <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            {/* 2-SIDED PRODUCT GRID (2 columns on both Mobile and Desktop) */}
            <div className="grid grid-cols-2 gap-3.5 sm:gap-6">
              {featuredProducts.map((product) => {
                const isOutOfStock = product.stockQuantity <= 0;
                const meta = getCategoryMeta(product.category);

                return (
                  <Link
                    key={product.id}
                    href={`/products/${product.id}`}
                    className={`floating-card rounded-3xl p-3 sm:p-4 flex flex-col md:flex-row gap-3.5 sm:gap-5 group ${
                      isOutOfStock ? "opacity-80" : ""
                    }`}
                  >
                    {/* Left Side: Cute Pastel Image Frame */}
                    <div className="relative w-full md:w-44 aspect-square md:aspect-auto md:h-44 rounded-2xl overflow-hidden bg-slate-100 shrink-0 border border-slate-100">
                      <Image
                        src={product.imageUrl}
                        alt={product.title}
                        fill
                        unoptimized
                        className="object-cover group-hover:scale-105 transition-transform duration-500"
                      />
                      {product.isCustomizable && !isOutOfStock && (
                        <span className="absolute top-2 left-2 bg-[#FF6B1A] text-white text-[9px] font-black uppercase px-2 py-0.5 rounded-full shadow">
                          Print Ready
                        </span>
                      )}
                      {isOutOfStock && (
                        <div className="absolute inset-0 bg-white/75 backdrop-blur-[2px] flex items-center justify-center p-2">
                          <span className="bg-red-50 text-red-600 border border-red-200 text-[10px] font-extrabold uppercase px-2.5 py-1 rounded-full flex items-center gap-1">
                            <AlertTriangle className="w-3 h-3" /> Out of Stock
                          </span>
                        </div>
                      )}
                    </div>

                    {/* Right Side: Clean Product Info */}
                    <div className="flex-1 flex flex-col justify-between min-w-0 py-0.5">
                      <div className="space-y-1.5 sm:space-y-2">
                        <div className="flex flex-wrap items-center justify-between gap-1.5">
                          <span
                            className={`text-[9px] sm:text-[10px] font-extrabold px-2.5 py-0.5 rounded-full border ${meta.badgeBg} ${meta.badgeText}`}
                          >
                            {meta.label}
                          </span>
                          <span
                            className={`text-[10px] font-bold ${
                              isOutOfStock
                                ? "text-red-500"
                                : product.stockQuantity <= 3
                                ? "text-amber-600"
                                : "text-emerald-600"
                            }`}
                          >
                            {isOutOfStock
                              ? "Sold out"
                              : product.stockQuantity <= 3
                              ? `Only ${product.stockQuantity} left`
                              : `${product.stockQuantity} in stock`}
                          </span>
                        </div>

                        <h3 className="text-xs sm:text-base font-black text-[#1E1B7A] group-hover:text-[#FF6B1A] transition line-clamp-2 leading-snug">
                          {product.title}
                        </h3>

                        {product.description && (
                          <p className="hidden sm:line-clamp-2 text-xs text-slate-500 leading-relaxed">
                            {product.description}
                          </p>
                        )}
                      </div>

                      <div className="flex items-center justify-between gap-2 pt-3 mt-2 border-t border-slate-100">
                        <div>
                          <span className="text-[9px] uppercase font-bold text-slate-400 block">
                            Price
                          </span>
                          <span className="text-sm sm:text-lg font-mono font-black text-[#1E1B7A]">
                            GH₵ {product.price.toFixed(2)}
                          </span>
                        </div>

                        <span className="inline-flex items-center gap-1 bg-indigo-50 group-hover:bg-[#1E1B7A] text-[#1E1B7A] group-hover:text-white text-[10px] sm:text-xs font-extrabold px-3 sm:px-4 py-2 rounded-full transition">
                          <span className="hidden sm:inline">View</span>
                          <ArrowRight className="w-3.5 h-3.5" />
                        </span>
                      </div>
                    </div>
                  </Link>
                );
              })}
            </div>
          </div>
        </section>
      )}

      {/* PHYSICAL STOREFRONT FLOATING CARDS */}
      <section className="max-w-7xl mx-auto py-14 sm:py-20 px-4 sm:px-6">
        <div className="text-center max-w-2xl mx-auto mb-10 sm:mb-14 space-y-2">
          <span className="text-[11px] font-extrabold uppercase tracking-widest text-[#FF6B1A]">
            Visit Us In Person
          </span>
          <h2 className="text-2xl sm:text-4xl font-black text-[#1E1B7A] tracking-tight">
            Our Physical Hub in Hohoe
          </h2>
          <p className="text-xs sm:text-sm text-slate-500">
            Friendly counter assistance for instant banking, mobile money cash-in/out, and order pickup.
          </p>
        </div>

        <div className="grid md:grid-cols-3 gap-6 sm:gap-8">
          {/* Card 1 */}
          <div className="floating-card rounded-3xl overflow-hidden p-3.5 group">
            <div className="relative h-52 sm:h-56 w-full overflow-hidden rounded-2xl bg-slate-100">
              <Image
                src="/shop-day.jpeg"
                alt="Constant A. Liberty Ventures Shopfront"
                fill
                className="object-cover group-hover:scale-105 transition duration-500"
              />
            </div>
            <div className="p-3.5 pt-4 space-y-1.5">
              <span className="inline-block text-[10px] font-extrabold uppercase tracking-wider text-sky-700 bg-sky-50 px-2.5 py-0.5 rounded-full">
                Our Storefront
              </span>
              <h3 className="text-base sm:text-lg font-black text-[#1E1B7A]">
                Easy to Find in Hohoe
              </h3>
              <p className="text-slate-600 text-xs leading-relaxed">
                Drop by off Likpe Road Bungalow for fast product pickups, jersey fittings, and MoMo transfers.
              </p>
            </div>
          </div>

          {/* Card 2 */}
          <div className="floating-card rounded-3xl overflow-hidden p-3.5 group">
            <div className="relative h-52 sm:h-56 w-full overflow-hidden rounded-2xl bg-slate-100">
              <Image
                src="/shop-interior.jpeg"
                alt="Shop Counter Desks"
                fill
                className="object-cover group-hover:scale-105 transition duration-500"
              />
            </div>
            <div className="p-3.5 pt-4 space-y-1.5">
              <span className="inline-block text-[10px] font-extrabold uppercase tracking-wider text-violet-700 bg-violet-50 px-2.5 py-0.5 rounded-full">
                Inside The Shop
              </span>
              <h3 className="text-base sm:text-lg font-black text-[#1E1B7A]">
                Fast Counter Service
              </h3>
              <p className="text-slate-600 text-xs leading-relaxed">
                Clean, welcoming desks where our team helps you with bill payments, print jobs, and data bundles.
              </p>
            </div>
          </div>

          {/* Card 3 */}
          <div className="floating-card rounded-3xl overflow-hidden p-3.5 group">
            <div className="relative h-52 sm:h-56 w-full overflow-hidden rounded-2xl bg-slate-100">
              <Image
                src="/shop-agent.jpeg"
                alt="Fidelity Bank Agent Point"
                fill
                className="object-cover group-hover:scale-105 transition duration-500"
              />
            </div>
            <div className="p-3.5 pt-4 space-y-1.5">
              <span className="inline-block text-[10px] font-extrabold uppercase tracking-wider text-[#FF6B1A] bg-orange-50 px-2.5 py-0.5 rounded-full">
                Fidelity Bank Agent
              </span>
              <h3 className="text-base sm:text-lg font-black text-[#1E1B7A]">
                Official Banking Agent
              </h3>
              <p className="text-slate-600 text-xs leading-relaxed">
                Open a new SMART bank account, deposit or withdraw cash, and send interbank transfers safely.
              </p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
