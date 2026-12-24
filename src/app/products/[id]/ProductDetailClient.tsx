"use client";

import { useState } from "react";
import { useCart } from "@/store/useCart";
import { getCategoryMeta } from "@/lib/productUtils";
import {
  ShoppingBag,
  CheckCircle,
  AlertTriangle,
  ShieldCheck,
  Plus,
  Minus,
  ArrowRight,
  Sparkles,
} from "lucide-react";
import Link from "next/link";
import Image from "next/image";

interface Product {
  id: string;
  title: string;
  description: string;
  price: number;
  category: string;
  stockQuantity: number;
  imageUrl: string;
  isCustomizable: boolean;
}

export default function ProductDetailClient({ product }: { product: Product }) {
  const addItem = useCart((state) => state.addItem);

  const [quantity, setQuantity] = useState(1);
  const [teamName, setTeamName] = useState("");
  const [season, setSeason] = useState("");
  const [kitType, setKitType] = useState("Home");
  const [size, setSize] = useState("L");
  const [wantsCustomization, setWantsCustomization] = useState(false);
  const [customName, setCustomName] = useState("");
  const [customNumber, setCustomNumber] = useState("");
  const [added, setAdded] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  const isOutOfStock = product.stockQuantity <= 0;
  const isApparel = product.category.toLowerCase() === "apparel" || product.isCustomizable;
  const categoryMeta = getCategoryMeta(product.category);

  const customizationFee = wantsCustomization ? 50 : 0;
  const unitPrice = product.price + customizationFee;

  const displayTitle = teamName.trim()
    ? `${teamName.trim()} Jersey (${kitType}${season.trim() ? ` - ${season.trim()}` : ""})`
    : product.title;

  const handleAddToCart = () => {
    if (isOutOfStock) {
      setErrorMsg("This product is currently out of stock.");
      return;
    }

    if (quantity > product.stockQuantity) {
      setErrorMsg(`Sorry, we only have ${product.stockQuantity} unit(s) available in stock.`);
      return;
    }

    setErrorMsg("");

    addItem({
      id: `${product.id}-${Date.now()}`,
      productId: product.id,
      title: displayTitle,
      price: unitPrice,
      quantity,
      stockQuantity: product.stockQuantity,
      imageUrl: product.imageUrl,
      customOptions: isApparel
        ? {
            teamName: teamName || "Standard Team",
            season: season || "Current Season",
            kitType,
            size,
            customized: wantsCustomization ? "Yes (+GH₵ 50)" : "No",
            printedName: wantsCustomization ? customName || "N/A" : "None",
            printedNumber: wantsCustomization ? customNumber || "N/A" : "None",
          }
        : undefined,
    });

    setAdded(true);
    setTimeout(() => setAdded(false), 3000);
  };

  return (
    <div className="floating-card rounded-[32px] p-5 sm:p-8 grid md:grid-cols-2 gap-8 items-start animate-fade-in-up">
      {/* LEFT SIDE: Floating Studio Image Container */}
      <div className="relative aspect-square rounded-3xl overflow-hidden bg-slate-50 border border-slate-100 shadow-inner">
        <Image
          src={product.imageUrl}
          alt={product.title}
          fill
          unoptimized
          className="object-cover"
        />

        <span
          className={`absolute top-3 left-3 text-[10px] font-extrabold px-3 py-1 rounded-full border shadow-sm bg-white/95 backdrop-blur-md ${categoryMeta.badgeText}`}
        >
          {categoryMeta.label}
        </span>

        {isOutOfStock && (
          <div className="absolute inset-0 bg-white/80 backdrop-blur-xs flex items-center justify-center p-4">
            <span className="bg-red-50 border border-red-200 text-red-600 font-black text-xs uppercase px-4 py-2 rounded-full flex items-center gap-2 shadow-sm">
              <AlertTriangle className="w-4 h-4" /> Out of Stock
            </span>
          </div>
        )}
      </div>

      {/* RIGHT SIDE: Details & Customization */}
      <div className="flex flex-col justify-between space-y-6">
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span
              className={`text-[11px] font-extrabold px-3 py-1 rounded-full border ${
                isOutOfStock
                  ? "bg-red-50 text-red-600 border-red-200"
                  : product.stockQuantity <= 3
                  ? "bg-amber-50 text-amber-700 border-amber-200"
                  : "bg-emerald-50 text-emerald-700 border-emerald-200"
              }`}
            >
              {isOutOfStock
                ? "Currently Out of Stock"
                : product.stockQuantity <= 3
                ? `Hurry! Only ${product.stockQuantity} left in stock`
                : `${product.stockQuantity} units available`}
            </span>
          </div>

          <h1 className="text-2xl sm:text-3xl font-black text-[#1E1B7A] leading-tight">
            {displayTitle}
          </h1>

          <div className="flex flex-wrap items-center gap-3">
            <p className="text-3xl font-mono font-black text-[#FF6B1A]">
              GH₵ {unitPrice.toFixed(2)}
            </p>
            {wantsCustomization && (
              <span className="text-[11px] font-bold text-emerald-700 bg-emerald-50 px-3 py-1 rounded-full border border-emerald-200">
                +GH₵ 50 Custom Name/Number
              </span>
            )}
          </div>

          {product.description && (
            <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
              {product.description}
            </p>
          )}

          {/* APPAREL / JERSEY OPTIONS */}
          {isApparel && !isOutOfStock && (
            <div className="space-y-4 p-4 sm:p-5 bg-slate-50/90 border border-slate-200/80 rounded-2xl">
              <div className="flex items-center gap-1.5 text-xs font-black text-[#1E1B7A]">
                <Sparkles className="w-4 h-4 text-[#FF6B1A]" />
                <span>Jersey Customization Options</span>
              </div>

              <div>
                <label className="text-[10px] uppercase font-bold text-slate-500">
                  Team or Country
                </label>
                <input
                  type="text"
                  value={teamName}
                  onChange={(e) => setTeamName(e.target.value)}
                  placeholder="e.g. Real Madrid, Arsenal, Ghana"
                  className="w-full mt-1 bg-white border border-slate-200 rounded-xl p-2.5 text-xs font-semibold text-slate-900 focus:outline-none focus:border-[#1E1B7A] transition"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-[10px] uppercase font-bold text-slate-500">
                    Season Edition
                  </label>
                  <input
                    type="text"
                    value={season}
                    onChange={(e) => setSeason(e.target.value)}
                    placeholder="e.g. 2025/2026"
                    className="w-full mt-1 bg-white border border-slate-200 rounded-xl p-2.5 text-xs font-semibold text-slate-900 focus:outline-none focus:border-[#1E1B7A] transition"
                  />
                </div>

                <div>
                  <label className="text-[10px] uppercase font-bold text-slate-500">
                    Kit Type
                  </label>
                  <select
                    value={kitType}
                    onChange={(e) => setKitType(e.target.value)}
                    className="w-full mt-1 bg-white border border-slate-200 rounded-xl p-2.5 text-xs font-bold text-[#1E1B7A] focus:outline-none focus:border-[#1E1B7A]"
                  >
                    <option value="Home">Home Kit</option>
                    <option value="Away">Away Kit</option>
                    <option value="Third">Third Kit</option>
                    <option value="Special Edition">Special Edition</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="text-[10px] uppercase font-bold text-slate-500">Size</label>
                <select
                  value={size}
                  onChange={(e) => setSize(e.target.value)}
                  className="w-full mt-1 bg-white border border-slate-200 rounded-xl p-2.5 text-xs font-bold text-[#1E1B7A] focus:outline-none focus:border-[#1E1B7A]"
                >
                  <option value="S">Small (S)</option>
                  <option value="M">Medium (M)</option>
                  <option value="L">Large (L)</option>
                  <option value="XL">Extra Large (XL)</option>
                  <option value="XXL">2XL</option>
                </select>
              </div>

              {/* Custom Name & Number */}
              <div className="border-t border-slate-200 pt-3 space-y-3">
                <label className="text-[10px] uppercase font-bold text-[#1E1B7A] block">
                  Print Name &amp; Number on the back? (+ GH₵ 50.00)
                </label>

                <div className="grid grid-cols-2 gap-2.5">
                  <button
                    type="button"
                    onClick={() => setWantsCustomization(false)}
                    className={`py-2.5 rounded-xl text-xs font-extrabold border transition ${
                      !wantsCustomization
                        ? "bg-[#1E1B7A] text-white border-[#1E1B7A] shadow-sm"
                        : "bg-white text-slate-600 border-slate-200 hover:border-slate-300"
                    }`}
                  >
                    Plain Back
                  </button>
                  <button
                    type="button"
                    onClick={() => setWantsCustomization(true)}
                    className={`py-2.5 rounded-xl text-xs font-extrabold border transition ${
                      wantsCustomization
                        ? "bg-[#FF6B1A] text-white border-[#FF6B1A] shadow-sm"
                        : "bg-white text-slate-600 border-slate-200 hover:border-orange-200"
                    }`}
                  >
                    Custom (+GH₵ 50)
                  </button>
                </div>

                {wantsCustomization && (
                  <div className="grid grid-cols-2 gap-3 pt-1 animate-fade-in">
                    <div>
                      <label className="text-[10px] uppercase font-bold text-slate-500">
                        Name to Print
                      </label>
                      <input
                        type="text"
                        value={customName}
                        onChange={(e) => setCustomName(e.target.value)}
                        placeholder="e.g. KWAME"
                        className="w-full mt-1 bg-white border border-orange-300 rounded-xl p-2.5 text-xs font-bold text-slate-900 focus:outline-none focus:border-[#FF6B1A]"
                      />
                    </div>
                    <div>
                      <label className="text-[10px] uppercase font-bold text-slate-500">
                        Number
                      </label>
                      <input
                        type="text"
                        value={customNumber}
                        onChange={(e) => setCustomNumber(e.target.value)}
                        placeholder="e.g. 10"
                        className="w-full mt-1 bg-white border border-orange-300 rounded-xl p-2.5 text-xs font-mono font-bold text-slate-900 focus:outline-none focus:border-[#FF6B1A]"
                      />
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* QUANTITY PICKER */}
          {!isOutOfStock && (
            <div className="p-4 bg-slate-50 border border-slate-200/80 rounded-2xl flex items-center justify-between">
              <div>
                <p className="text-xs font-extrabold text-[#1E1B7A]">Quantity</p>
                <p className="text-[11px] text-slate-500">
                  Max available: {product.stockQuantity}
                </p>
              </div>

              <div className="flex items-center bg-white border border-slate-200 rounded-xl p-1 shadow-xs">
                <button
                  type="button"
                  onClick={() => setQuantity(Math.max(1, quantity - 1))}
                  disabled={quantity <= 1}
                  className="p-2 hover:bg-slate-100 rounded-lg transition text-slate-600 disabled:opacity-30 disabled:cursor-not-allowed"
                >
                  <Minus className="w-3.5 h-3.5" />
                </button>
                <span className="w-10 text-center font-mono font-black text-sm text-[#1E1B7A]">
                  {quantity}
                </span>
                <button
                  type="button"
                  onClick={() => setQuantity(Math.min(product.stockQuantity, quantity + 1))}
                  disabled={quantity >= product.stockQuantity}
                  className="p-2 hover:bg-slate-100 rounded-lg transition text-slate-600 disabled:opacity-30 disabled:cursor-not-allowed"
                >
                  <Plus className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          )}

          {errorMsg && (
            <div className="p-3 bg-red-50 border border-red-200 rounded-xl text-red-700 text-xs font-bold">
              {errorMsg}
            </div>
          )}
        </div>

        {/* ADD TO CART ACTION */}
        <div className="space-y-3 pt-4 border-t border-slate-100">
          <button
            type="button"
            onClick={handleAddToCart}
            disabled={isOutOfStock}
            className={`w-full py-4 rounded-full text-xs sm:text-sm font-black uppercase tracking-wider flex items-center justify-center gap-2 transition-all duration-200 btn-press ${
              isOutOfStock
                ? "bg-slate-200 text-slate-500 cursor-not-allowed"
                : added
                ? "bg-emerald-600 text-white shadow-lg shadow-emerald-600/25"
                : "bg-gradient-to-r from-[#1E1B7A] to-[#4F46E5] hover:from-[#FF6B1A] hover:to-[#F59E0B] text-white shadow-[0_14px_30px_-8px_rgba(30,27,122,0.35)]"
            }`}
          >
            {added ? (
              <>
                <CheckCircle className="w-4 h-4 animate-bounce" /> Added to Cart!
              </>
            ) : isOutOfStock ? (
              <>
                <AlertTriangle className="w-4 h-4" /> Out of Stock
              </>
            ) : (
              <>
                <ShoppingBag className="w-4 h-4" /> Add to Cart &bull; GH₵{" "}
                {(unitPrice * quantity).toFixed(2)}
              </>
            )}
          </button>

          {added && (
            <Link
              href="/checkout"
              className="w-full py-3.5 bg-orange-50 hover:bg-[#FF6B1A] text-[#FF6B1A] hover:text-white border border-orange-200 rounded-full text-xs font-black uppercase tracking-wider flex items-center justify-center gap-2 transition animate-fade-in"
            >
              Proceed to Checkout <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          )}

          <div className="flex items-center justify-center gap-2 text-[11px] text-slate-500 font-medium">
            <ShieldCheck className="w-4 h-4 text-emerald-600" />
            <span>Pay securely online via Mobile Money / Card or on Delivery</span>
          </div>
        </div>
      </div>
    </div>
  );
}
