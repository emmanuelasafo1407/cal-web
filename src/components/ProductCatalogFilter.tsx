"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { Search, ArrowRight, AlertTriangle, Sparkles, Package } from "lucide-react";
import { resolveProductImageUrl, getCategoryMeta } from "@/lib/productUtils";

export interface CatalogProductRow {
  id: string;
  title: string;
  description: string;
  price: number;
  stockQuantity: number;
  category: string;
  imageUrl: string;
  isCustomizable: boolean;
}

interface FilterProps {
  initialProducts: CatalogProductRow[];
  initialCategory?: string;
}

export default function ProductCatalogFilter({
  initialProducts,
  initialCategory = "all",
}: FilterProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState(
    initialCategory.toLowerCase() || "all"
  );

  const categories = [
    { id: "all", label: "All Products" },
    { id: "hardware", label: "Phones & Gadgets" },
    { id: "electronics", label: "Accessories" },
    { id: "acoustics", label: "Sound Systems" },
    { id: "lighting", label: "LED Lighting" },
    { id: "apparel", label: "Custom Jerseys" },
    { id: "fabrics", label: "Fabrics" },
  ];

  const filteredProducts = initialProducts.filter((p) => {
    const matchesSearch =
      p.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (p.description && p.description.toLowerCase().includes(searchQuery.toLowerCase()));
    const matchesCategory =
      selectedCategory === "all" || p.category.toLowerCase() === selectedCategory.toLowerCase();
    return matchesSearch && matchesCategory;
  });

  return (
    <div className="space-y-8 sm:space-y-10">
      {/* Floating White Search & Category Pill Card */}
      <div className="floating-card rounded-3xl p-4 sm:p-6 space-y-4">
        <div className="relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-4 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search phones, chargers, LED bulbs, jerseys..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-slate-50 border border-slate-200/80 rounded-2xl pl-11 pr-4 py-3.5 text-xs sm:text-sm font-semibold text-slate-800 placeholder-slate-400 focus:outline-none focus:border-[#1E1B7A] focus:bg-white transition"
          />
        </div>

        {/* Scrollable Category Filter Pills */}
        <div className="flex items-center gap-2 overflow-x-auto pb-1">
          {categories.map((tab) => {
            const active = selectedCategory === tab.id;
            const count =
              tab.id === "all"
                ? initialProducts.length
                : initialProducts.filter((p) => p.category.toLowerCase() === tab.id).length;

            if (tab.id !== "all" && count === 0) return null;

            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setSelectedCategory(tab.id)}
                className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-extrabold whitespace-nowrap transition-all duration-200 btn-press ${
                  active
                    ? "bg-[#1E1B7A] text-white shadow-md shadow-indigo-900/20"
                    : "bg-slate-100/90 text-slate-600 hover:bg-orange-50 hover:text-[#FF6B1A]"
                }`}
              >
                <span>{tab.label}</span>
                <span
                  className={`text-[10px] font-mono px-1.5 py-0.5 rounded-full ${
                    active ? "bg-white/20 text-white" : "bg-white text-slate-500"
                  }`}
                >
                  {count}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* 2-Sided Floating Grid of Products */}
      {filteredProducts.length === 0 ? (
        <div className="floating-card rounded-3xl text-center py-16 px-4 space-y-3">
          <div className="w-14 h-14 mx-auto rounded-2xl bg-indigo-50 text-[#1E1B7A] flex items-center justify-center">
            <Package className="w-7 h-7" />
          </div>
          <h3 className="text-base font-black text-[#1E1B7A]">No Matching Products Found</h3>
          <p className="text-xs text-slate-500 max-w-sm mx-auto">
            Try clearing your search or selecting another category pill above.
          </p>
          {selectedCategory !== "all" || searchQuery ? (
            <button
              type="button"
              onClick={() => {
                setSelectedCategory("all");
                setSearchQuery("");
              }}
              className="inline-flex items-center gap-1.5 bg-[#FF6B1A] text-white text-xs font-extrabold px-5 py-2.5 rounded-full shadow-sm hover:opacity-90 transition"
            >
              Show All Products
            </button>
          ) : null}
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-3.5 sm:gap-6">
          {filteredProducts.map((product) => {
            const validImg = resolveProductImageUrl(product.imageUrl);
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
                {/* Left Side: Floating Product Visual */}
                <div className="relative w-full md:w-44 aspect-square md:aspect-auto md:h-44 rounded-2xl overflow-hidden bg-slate-100 shrink-0 border border-slate-100">
                  <Image
                    src={validImg}
                    alt={product.title || "Product"}
                    fill
                    unoptimized
                    className="object-cover group-hover:scale-105 transition-transform duration-500"
                  />

                  {product.isCustomizable && !isOutOfStock && (
                    <span className="absolute top-2 left-2 inline-flex items-center gap-1 bg-gradient-to-r from-[#FF6B1A] to-[#F59E0B] text-white text-[9px] font-black uppercase px-2.5 py-0.5 rounded-full shadow">
                      <Sparkles className="w-2.5 h-2.5" /> Custom Print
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

                {/* Right Side: Organized Details, Stock & Price */}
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
                          ? "Out of stock"
                          : product.stockQuantity <= 3
                          ? `Only ${product.stockQuantity} left`
                          : `${product.stockQuantity} in stock`}
                      </span>
                    </div>

                    <h3 className="text-xs sm:text-base font-black text-[#1E1B7A] group-hover:text-[#FF6B1A] transition line-clamp-2 leading-snug">
                      {product.title}
                    </h3>

                    <p className="hidden sm:line-clamp-2 text-xs text-slate-500 leading-relaxed">
                      {product.description || "Quality retail item ready for pickup or delivery."}
                    </p>
                  </div>

                  {/* Footer Price + Action Pill */}
                  <div className="flex items-center justify-between gap-2 pt-3 mt-2 border-t border-slate-100">
                    <div>
                      <span className="text-[9px] font-bold uppercase text-slate-400 block">
                        Price
                      </span>
                      <span className="text-sm sm:text-lg font-mono font-black text-[#1E1B7A]">
                        GH₵ {Number(product.price).toFixed(2)}
                      </span>
                    </div>

                    <span
                      className={`inline-flex items-center gap-1 text-[10px] sm:text-xs font-extrabold px-3 sm:px-4 py-2 rounded-full transition ${
                        isOutOfStock
                          ? "bg-slate-100 text-slate-400"
                          : "bg-[#1E1B7A] text-white group-hover:bg-[#FF6B1A] shadow-sm"
                      }`}
                    >
                      <span className="hidden sm:inline">
                        {isOutOfStock ? "Sold Out" : product.isCustomizable ? "Customize" : "Order"}
                      </span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </span>
                  </div>
                </div>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}
