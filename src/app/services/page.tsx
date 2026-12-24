"use client";

import ServiceOrderForm from "@/components/ServiceOrderForm";
import {
  Smartphone,
  GraduationCap,
  Landmark,
  Laptop,
  Palette,
  HeartHandshake,
  MessageCircle,
  Check,
} from "lucide-react";

export default function ServicesHubPage() {
  const MY_WHATSAPP = "233557334886";

  const fidelityFeatures = [
    "Deposit & Withdrawal",
    "Instant SMART Account Opening",
    "Funds & Interbank Transfer",
    "Cash to Wallet / Wallet to Cash",
    "Mini Statement & Balance Inquiry",
    "Bill Payment & Airtime Top Up",
  ];

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-slate-900 py-10 sm:py-16 px-4 sm:px-6 relative overflow-hidden">
      {/* Soft Pastel Halos */}
      <div className="absolute -top-24 -left-24 w-96 h-96 bg-orange-100/60 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute top-1/3 -right-24 w-96 h-96 bg-indigo-100/60 rounded-full blur-3xl pointer-events-none" />

      <div className="max-w-7xl mx-auto relative z-10 space-y-12">
        {/* Clean White Header */}
        <div className="text-center space-y-3 max-w-2xl mx-auto animate-fade-in-up">
          <span className="inline-flex items-center gap-1.5 text-[10px] font-extrabold uppercase tracking-widest text-[#FF6B1A] bg-orange-50 border border-orange-100 px-3.5 py-1.5 rounded-full">
            We Serve You With Greatness
          </span>
          <h1 className="text-3xl sm:text-5xl font-black text-[#1E1B7A] tracking-tight leading-tight">
            Banking, MoMo &amp;{" "}
            <span className="bg-gradient-to-r from-[#FF6B1A] to-[#6D28D9] bg-clip-text text-transparent">
              Digital Services
            </span>
          </h1>
          <p className="text-slate-500 text-xs sm:text-sm leading-relaxed">
            Visit us off Likpe Road Bungalow in Hohoe or start your order right here for Mobile Money, Data/AFA bundles, WAEC Checkers, Fidelity Banking, and Creative Design.
          </p>
        </div>

        {/* Floating Cards Services Grid */}
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-7">
          {/* 1. FIDELITY BANKING AGENT */}
          <div className="floating-card rounded-[28px] p-6 sm:p-7 flex flex-col justify-between border-t-4 border-t-[#FF6B1A]">
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-extrabold uppercase tracking-wider text-[#FF6B1A] bg-orange-50 border border-orange-100 px-3 py-1 rounded-full">
                  Fidelity Bank Agent
                </span>
                <div className="w-10 h-10 rounded-2xl bg-orange-50 text-[#FF6B1A] flex items-center justify-center">
                  <Landmark className="w-5 h-5" />
                </div>
              </div>

              <h3 className="text-xl font-black text-[#1E1B7A]">
                Your Banking Near You
              </h3>

              <div className="grid grid-cols-1 gap-1.5">
                {fidelityFeatures.map((feat) => (
                  <p key={feat} className="text-xs font-semibold text-slate-600 flex items-center gap-2">
                    <span className="w-4 h-4 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center shrink-0">
                      <Check className="w-2.5 h-2.5 stroke-[3]" />
                    </span>
                    {feat}
                  </p>
                ))}
              </div>

              <div className="flex justify-between items-center bg-emerald-50/80 border border-emerald-200/70 p-3 rounded-2xl">
                <span className="text-[11px] font-bold text-slate-700">SMART Account Opening</span>
                <span className="text-[10px] font-black text-emerald-700 bg-white px-2.5 py-1 rounded-full shadow-2xs">
                  FREE
                </span>
              </div>
            </div>

            <div className="pt-6">
              <ServiceOrderForm serviceType="banking" title="Request Banking Service" />
            </div>
          </div>

          {/* 2. MOMO & DATA / AFA BUNDLES */}
          <div className="floating-card rounded-[28px] p-6 sm:p-7 flex flex-col justify-between border-t-4 border-t-amber-400">
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-extrabold uppercase tracking-wider text-amber-700 bg-amber-50 border border-amber-200/70 px-3 py-1 rounded-full">
                  MTN &bull; Telecel &bull; AT
                </span>
                <div className="w-10 h-10 rounded-2xl bg-amber-50 text-amber-600 flex items-center justify-center">
                  <Smartphone className="w-5 h-5" />
                </div>
              </div>

              <h3 className="text-xl font-black text-[#1E1B7A]">
                MoMo, Airtime &amp; AFA Data
              </h3>

              <p className="text-slate-600 text-xs leading-relaxed">
                Affordable Data &amp; AFA bundles plus instant airtime recharge for MTN, Telecel, and AirtelTigo. Cash-in and cash-out available daily at our Hohoe counter.
              </p>

              <div className="bg-amber-50/70 border border-amber-200/60 rounded-2xl p-3.5 space-y-1">
                <p className="text-amber-800 font-extrabold uppercase text-[10px]">
                  Instant Counter &amp; Online Top-Up
                </p>
                <p className="text-slate-600 text-[11px] leading-relaxed">
                  Fast mobile money deposits, withdrawals &amp; bulk data packages.
                </p>
              </div>
            </div>

            <div className="pt-6">
              <ServiceOrderForm serviceType="momo" title="Buy Airtime or Bundle" />
            </div>
          </div>

          {/* 3. WAEC RESULT CHECKERS */}
          <div className="floating-card rounded-[28px] p-6 sm:p-7 flex flex-col justify-between border-t-4 border-t-emerald-500">
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-extrabold uppercase tracking-wider text-emerald-700 bg-emerald-50 border border-emerald-200/70 px-3 py-1 rounded-full">
                  Exam Vouchers
                </span>
                <div className="w-10 h-10 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
                  <GraduationCap className="w-5 h-5" />
                </div>
              </div>

              <h3 className="text-xl font-black text-[#1E1B7A]">
                WAEC Result Checkers
              </h3>

              <p className="text-slate-600 text-xs leading-relaxed">
                Get genuine WAEC BECE, WASSCE, and NOV/DEC result checker pins right away. Choose a voucher pin or let us check and print your result slip for you.
              </p>

              <div className="flex justify-between items-center bg-slate-50 border border-slate-200/70 p-3.5 rounded-2xl">
                <span className="text-[11px] font-bold text-slate-600">Voucher Price</span>
                <span className="font-mono text-base text-[#1E1B7A] font-black">GH₵ 30.00</span>
              </div>
            </div>

            <div className="pt-6">
              <ServiceOrderForm serviceType="checker" title="Order Result Checker" />
            </div>
          </div>

          {/* 4. CUSTOM LAPTOP SKINS */}
          <div className="floating-card rounded-[28px] p-6 sm:p-7 flex flex-col justify-between border-t-4 border-t-sky-500">
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-extrabold uppercase tracking-wider text-sky-700 bg-sky-50 border border-sky-200/70 px-3 py-1 rounded-full">
                  Device Protection
                </span>
                <div className="w-10 h-10 rounded-2xl bg-sky-50 text-sky-600 flex items-center justify-center">
                  <Laptop className="w-5 h-5" />
                </div>
              </div>

              <h3 className="text-xl font-black text-[#1E1B7A]">
                Custom Laptop Skins
              </h3>

              <p className="text-slate-600 text-xs leading-relaxed">
                Protect your laptop from scratches and make it stand out. Precision-cut matte vinyl decals customized with your favorite artwork, brand logo, or photo.
              </p>

              <div className="bg-sky-50/70 border border-sky-200/60 rounded-2xl p-3 text-xs font-semibold text-sky-900 text-center">
                Custom fit for MacBook, HP, Dell, Lenovo &amp; more.
              </div>
            </div>

            <div className="pt-6">
              <a
                href={`https://wa.me/${MY_WHATSAPP}?text=${encodeURIComponent(
                  "Hello, I would like to order a custom laptop skin/sticker. Let's discuss the size and design."
                )}`}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full inline-flex items-center justify-center gap-2 bg-sky-600 hover:bg-sky-700 text-white font-extrabold text-xs uppercase tracking-wider py-3.5 rounded-full shadow-sm transition btn-press"
              >
                <MessageCircle className="w-4 h-4" /> Order on WhatsApp
              </a>
            </div>
          </div>

          {/* 5. VISUAL GRAPHICS & VIDEO EDITING */}
          <div className="floating-card rounded-[28px] p-6 sm:p-7 flex flex-col justify-between border-t-4 border-t-violet-600">
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-extrabold uppercase tracking-wider text-violet-700 bg-violet-50 border border-violet-200/70 px-3 py-1 rounded-full">
                  Visual Studio
                </span>
                <div className="w-10 h-10 rounded-2xl bg-violet-50 text-violet-600 flex items-center justify-center">
                  <Palette className="w-5 h-5" />
                </div>
              </div>

              <h3 className="text-xl font-black text-[#1E1B7A]">
                Graphics &amp; Video Editing
              </h3>

              <p className="text-slate-600 text-xs leading-relaxed">
                Premium flyers for churches, businesses &amp; events, logos, banners, social media graphics, and sharp promotional video edits delivered fast.
              </p>

              <div className="bg-violet-50/70 border border-violet-200/60 rounded-2xl p-3 text-xs font-semibold text-violet-900 text-center">
                High-resolution prints &amp; digital social formats.
              </div>
            </div>

            <div className="pt-6">
              <a
                href={`https://wa.me/${MY_WHATSAPP}?text=${encodeURIComponent(
                  "Hello, I would like to inquire about your graphic design and video editing services."
                )}`}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full inline-flex items-center justify-center gap-2 bg-violet-600 hover:bg-violet-700 text-white font-extrabold text-xs uppercase tracking-wider py-3.5 rounded-full shadow-sm transition btn-press"
              >
                <MessageCircle className="w-4 h-4" /> Chat on WhatsApp
              </a>
            </div>
          </div>

          {/* 6. POSITIVE & LIFE QUOTES + DIRECT HUB */}
          <div className="floating-card rounded-[28px] p-6 sm:p-7 flex flex-col justify-between border-t-4 border-t-[#1E1B7A] bg-gradient-to-br from-white to-indigo-50/40">
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-extrabold uppercase tracking-wider text-[#1E1B7A] bg-indigo-50 border border-indigo-100 px-3 py-1 rounded-full">
                  Community &amp; Quotes
                </span>
                <div className="w-10 h-10 rounded-2xl bg-indigo-50 text-[#1E1B7A] flex items-center justify-center">
                  <HeartHandshake className="w-5 h-5" />
                </div>
              </div>

              <h3 className="text-xl font-black text-[#1E1B7A]">
                Positive &amp; Life Quotes
              </h3>

              <blockquote className="bg-white border border-indigo-100 rounded-2xl p-4 text-xs italic text-slate-600 leading-relaxed shadow-2xs">
                &ldquo;Greatness begins with consistent small steps, honest service, and uplifting the community around you every single day.&rdquo;
              </blockquote>

              <p className="text-[11px] text-slate-500">
                Need custom motivational posters or daily community updates? Reach out directly.
              </p>
            </div>

            <div className="pt-6">
              <a
                href="https://wa.me/233544208963"
                target="_blank"
                rel="noopener noreferrer"
                className="w-full inline-flex items-center justify-center gap-2 bg-[#1E1B7A] hover:bg-[#FF6B1A] text-white font-extrabold text-xs uppercase tracking-wider py-3.5 rounded-full shadow-sm transition btn-press"
              >
                <MessageCircle className="w-4 h-4" /> Connect With Us
              </a>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
