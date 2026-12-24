import Image from "next/image";
import Link from "next/link";
import { db } from "@/lib/db";
import { resolveProductImageUrl, getCategoryMeta } from "@/lib/productUtils";
import {
  ArrowRight,
  Smartphone,
  Shirt,
  Landmark,
  Wifi,
  GraduationCap,
  Palette,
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
      subtitle: "Smartphones, feature phones and speakers",
      href: "/products?category=hardware",
      icon: Smartphone,
      iconBg: "bg-sky-600 text-white",
    },
    {
      title: "Custom Jerseys",
      subtitle: "Print your name and number on jerseys",
      href: "/products?category=apparel",
      icon: Shirt,
      iconBg: "bg-[#FF6B1A] text-white",
    },
    {
      title: "Fidelity Bank Agent",
      subtitle: "Open bank accounts, deposits and transfers",
      href: "/services",
      icon: Landmark,
      iconBg: "bg-[#1E1B7A] text-white",
    },
    {
      title: "MoMo & Data Bundles",
      subtitle: "MTN, Telecel and AT airtime or AFA data",
      href: "/services",
      icon: Wifi,
      iconBg: "bg-amber-500 text-white",
    },
    {
      title: "WAEC Checkers",
      subtitle: "BECE, WASSCE and NOVDEC result pins",
      href: "/services",
      icon: GraduationCap,
      iconBg: "bg-emerald-600 text-white",
    },
    {
      title: "Graphics & Skins",
      subtitle: "Flyers, videos and custom laptop skins",
      href: "/portfolio",
      icon: Palette,
      iconBg: "bg-violet-600 text-white",
    },
  ];

  const storefrontGallery = [
    {
      src: "/shop-day.jpeg",
      tag: "Shop Exterior",
      title: "Our Main Shop in Hohoe",
      desc: "Easy to locate for fast pick-up and counter assistance.",
    },
    {
      src: "/shop-interior.jpeg",
      tag: "Inside the Shop",
      title: "Customer Service Desks",
      desc: "Clean counters for quick bill payments, transfers, and purchases.",
    },
    {
      src: "/shop-agent.jpeg",
      tag: "Banking Counter",
      title: "Fidelity Bank Agent",
      desc: "Deposit cash, withdraw money, or open an account with your Ghana Card.",
    },
    {
      src: "/Storefront%20exterior%20view%20with%20person.jpeg",
      tag: "Welcome Point",
      title: "Friendly Staff Ready to Help",
      desc: "Walk in anytime for phones, chargers, LED bulbs, and custom jerseys.",
    },
    {
      src: "/Interior%20counters%20view.jpeg",
      tag: "Service Area",
      title: "MoMo & Printing Desk",
      desc: "Fast Mobile Money cash-in/cash-out, WAEC checks, and graphic design.",
    },
    {
      src: "/bg-evening.jpeg",
      tag: "Evening Hours",
      title: "Open Till Late",
      desc: "Visit us in the evening when you need quick top-ups or bank transfers.",
    },
  ];

  return (
    <div className="w-full bg-[#F8FAFC] text-slate-900 overflow-x-hidden">
      {/* CLEAN WHITE HERO SECTION */}
      <section className="bg-white border-b border-slate-200/70 pt-8 sm:pt-12 pb-12 sm:pb-16 px-4 sm:px-6">
        <div className="max-w-7xl mx-auto grid lg:grid-cols-12 gap-8 lg:gap-12 items-center">
          {/* Left Typography & Actions */}
          <div className="lg:col-span-6 space-y-5 animate-fade-in-up">
            <h1 className="text-3xl sm:text-5xl font-black tracking-tight text-[#1E1B7A] leading-[1.1]">
              Phones, Jerseys,{" "}
              <span className="text-[#FF6B1A]">Banking &amp; MoMo</span>{" "}
              in One Place.
            </h1>

            <p className="text-slate-600 text-sm sm:text-base max-w-xl leading-relaxed">
              Buy quality phones, accessories, LED bulbs, and custom football jerseys, or visit us for Fidelity Bank services, Mobile Money, Data/AFA bundles, WAEC checkers, and graphic design.
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <Link
                href="/products"
                className="inline-flex items-center gap-2 bg-[#1E1B7A] hover:bg-[#312E81] text-white font-bold text-xs sm:text-sm px-6 py-3.5 rounded-xl shadow-[0_10px_24px_-6px_rgba(30,27,122,0.4)] transition btn-press"
              >
                <ShoppingBag className="w-4 h-4 text-[#FF6B1A]" />
                <span>Shop Products</span>
                <ArrowRight className="w-4 h-4" />
              </Link>

              <Link
                href="/services"
                className="floating-chip inline-flex items-center gap-2 text-[#1E1B7A] hover:bg-[#FF6B1A] hover:text-white font-bold text-xs sm:text-sm px-6 py-3.5 btn-press"
              >
                <span>View Services</span>
              </Link>
            </div>
          </div>

          {/* Right Clean Floating Flyer Card */}
          <div className="lg:col-span-6 flex justify-center lg:justify-end animate-fade-in">
            <div className="floating-card rounded-3xl p-4 sm:p-5 w-full max-w-lg">
              <div className="relative aspect-[16/9] w-full overflow-hidden rounded-2xl border border-slate-200 bg-slate-100">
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
                  <h3 className="text-sm font-black text-[#1E1B7A]">
                    Constant A. Liberty Ventures
                  </h3>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Hohoe, Volta Region &bull; Ghana
                  </p>
                </div>

                <a
                  href="tel:0544208963"
                  className="floating-chip inline-flex items-center gap-1.5 text-[#1E1B7A] hover:text-[#FF6B1A] font-mono font-black text-xs px-4 py-2.5"
                >
                  <PhoneCall className="w-3.5 h-3.5 text-[#FF6B1A]" />
                  <span>0544208963</span>
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* CATEGORY FLOATING CARDS */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-10 sm:py-14">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 mb-6">
          <div>
            <h2 className="text-xl sm:text-2xl font-black text-[#1E1B7A] tracking-tight">
              Browse Categories
            </h2>
            <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
              Choose a category to see products or request a service.
            </p>
          </div>
          <Link
            href="/services"
            className="floating-chip text-xs font-bold text-[#1E1B7A] hover:text-[#FF6B1A] inline-flex items-center gap-1.5 px-4 py-2 w-fit"
          >
            <span>All Services</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3.5 sm:gap-4">
          {categoryCards.map((cat) => {
            const Icon = cat.icon;
            return (
              <Link
                key={cat.title}
                href={cat.href}
                className="floating-card rounded-2xl p-4 flex flex-col justify-between gap-3.5 group"
              >
                <div
                  className={`w-10 h-10 rounded-xl flex items-center justify-center shadow-xs ${cat.iconBg}`}
                >
                  <Icon className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-xs sm:text-sm font-black text-[#1E1B7A] group-hover:text-[#FF6B1A] transition leading-snug">
                    {cat.title}
                  </h3>
                  <p className="text-[11px] text-slate-500 mt-1 line-clamp-2 leading-relaxed">
                    {cat.subtitle}
                  </p>
                </div>
              </Link>
            );
          })}
        </div>
      </section>

      {/* FEATURED PRODUCTS: 2-SIDED FLOATING GRID */}
      {featuredProducts.length > 0 && (
        <section className="py-10 sm:py-14 px-4 sm:px-6">
          <div className="max-w-7xl mx-auto space-y-7">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
              <div className="space-y-2">
                <span className="floating-chip inline-block text-[11px] font-extrabold uppercase tracking-wider text-[#FF6B1A] px-3 py-1">
                  In Stock Now
                </span>
                <h2 className="text-2xl sm:text-3xl font-black text-[#1E1B7A] tracking-tight">
                  Latest Products
                </h2>
              </div>
              <Link
                href="/products"
                className="floating-chip inline-flex items-center gap-2 text-[#1E1B7A] hover:bg-[#1E1B7A] hover:text-white font-bold text-xs px-5 py-2.5 w-fit"
              >
                <span>See All Products</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>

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
                    {/* Left Image */}
                    <div className="relative w-full md:w-44 aspect-square md:aspect-auto md:h-44 rounded-2xl overflow-hidden bg-slate-100 shrink-0 border border-slate-200/70">
                      <Image
                        src={product.imageUrl}
                        alt={product.title}
                        fill
                        unoptimized
                        className="object-cover group-hover:scale-105 transition-transform duration-300"
                      />
                      {product.isCustomizable && !isOutOfStock && (
                        <span className="floating-chip absolute top-2 left-2 text-[#FF6B1A] text-[9px] font-black uppercase px-2.5 py-1">
                          Custom Print
                        </span>
                      )}
                      {isOutOfStock && (
                        <div className="absolute inset-0 bg-white/90 flex items-center justify-center p-2">
                          <span className="floating-chip text-red-600 text-[10px] font-bold uppercase px-2.5 py-1 flex items-center gap-1">
                            <AlertTriangle className="w-3 h-3" /> Out of Stock
                          </span>
                        </div>
                      )}
                    </div>

                    {/* Right Info */}
                    <div className="flex-1 flex flex-col justify-between min-w-0 py-0.5">
                      <div className="space-y-1.5 sm:space-y-2">
                        <div className="flex flex-wrap items-center justify-between gap-1.5">
                          <span
                            className={`inline-flex items-center gap-1.5 text-[9px] sm:text-[10px] font-bold px-2.5 py-1 rounded-xl border ${meta.badgeBg} ${meta.badgeText}`}
                          >
                            <span className={`w-1.5 h-1.5 rounded-full ${meta.dotColor}`} />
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

                        <span className="floating-chip inline-flex items-center gap-1 text-[#1E1B7A] group-hover:bg-[#1E1B7A] group-hover:text-white text-[10px] sm:text-xs font-bold px-3 sm:px-4 py-2">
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

      {/* STOREFRONT AUTOMATIC HORIZONTAL SCROLLING GALLERY */}
      <section className="py-12 sm:py-16 bg-white border-t border-slate-200/70">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 mb-7 flex flex-col sm:flex-row sm:items-end justify-between gap-2">
          <div className="space-y-2">
            <span className="floating-chip inline-block text-[11px] font-extrabold uppercase tracking-wider text-[#FF6B1A] px-3 py-1">
              Visit Our Shop
            </span>
            <h2 className="text-2xl sm:text-3xl font-black text-[#1E1B7A] tracking-tight">
              Inside &amp; Outside Our Shop
            </h2>
          </div>
          <p className="text-xs text-slate-500">Hover any card to pause scroll</p>
        </div>

        <div className="marquee-container w-full overflow-x-auto scrollbar-none py-2">
          <div className="animate-marquee gap-5 px-4 sm:px-6">
            {[...storefrontGallery, ...storefrontGallery].map((card, index) => (
              <div
                key={`${card.title}-${index}`}
                className="floating-card rounded-3xl p-3.5 w-[270px] sm:w-[320px] shrink-0 group"
              >
                <div className="relative h-48 sm:h-52 w-full overflow-hidden rounded-2xl bg-slate-100 border border-slate-200/70">
                  <Image
                    src={card.src}
                    alt={card.title}
                    fill
                    unoptimized
                    className="object-cover group-hover:scale-105 transition duration-500"
                  />
                </div>
                <div className="pt-3.5 px-1 space-y-2">
                  <span className="floating-chip inline-block text-[10px] font-bold text-[#1E1B7A] px-2.5 py-1">
                    {card.tag}
                  </span>
                  <h3 className="text-sm sm:text-base font-black text-[#1E1B7A]">
                    {card.title}
                  </h3>
                  <p className="text-slate-600 text-xs leading-relaxed">
                    {card.desc}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
