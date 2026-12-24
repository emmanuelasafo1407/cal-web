import { db } from "@/lib/db";
import ProductCatalogFilter, { CatalogProductRow } from "@/components/ProductCatalogFilter";
import { resolveProductImageUrl } from "@/lib/productUtils";
import { ShoppingBag } from "lucide-react";

export const revalidate = 0;

interface ProductsPageProps {
  searchParams: Promise<{ category?: string }>;
}

export default async function ProductsCatalogPage({ searchParams }: ProductsPageProps) {
  const resolvedSearchParams = await searchParams;
  const initialCategory = resolvedSearchParams?.category || "all";

  const products = await db.product.findMany({
    orderBy: { createdAt: "desc" },
  });

  const formattedProducts: CatalogProductRow[] = products.map((p) => ({
    id: p.id,
    title: p.title,
    description: p.description || "",
    price: Number(p.price),
    category: p.category,
    stockQuantity: p.stockQuantity,
    imageUrl: resolveProductImageUrl(p.imageUrls),
    isCustomizable: p.isCustomizable || p.category.toLowerCase() === "apparel",
  }));

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-slate-900 py-8 sm:py-14 px-4 sm:px-6 relative overflow-hidden">
      {/* Soft Background Accents */}
      <div className="absolute top-0 left-0 w-80 h-80 bg-indigo-100/50 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute top-20 right-0 w-80 h-80 bg-orange-100/50 rounded-full blur-3xl pointer-events-none" />

      <div className="max-w-7xl mx-auto relative z-10 space-y-8">
        {/* Clean White Header */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div className="space-y-2">
            <span className="inline-flex items-center gap-1.5 text-[10px] font-extrabold uppercase tracking-widest text-[#FF6B1A] bg-orange-50 border border-orange-100 px-3 py-1 rounded-full">
              <ShoppingBag className="w-3 h-3" /> Official Catalog
            </span>
            <h1 className="text-3xl sm:text-5xl font-black text-[#1E1B7A] tracking-tight">
              Shop Our Products
            </h1>
            <p className="text-slate-500 text-xs sm:text-sm max-w-xl">
              Phones, headsets, Focus LED bulbs, accessories, and custom-printed football jerseys ready for delivery or pickup.
            </p>
          </div>
          <div className="bg-white border border-indigo-100 rounded-2xl px-4 py-2.5 shadow-sm text-xs font-bold text-[#1E1B7A] w-fit">
            {formattedProducts.length} Items Available
          </div>
        </div>

        {/* Interactive Search + 2-Sided Grid */}
        <ProductCatalogFilter
          initialProducts={formattedProducts}
          initialCategory={initialCategory}
        />
      </div>
    </div>
  );
}
