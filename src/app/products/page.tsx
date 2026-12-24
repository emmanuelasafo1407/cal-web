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
    <div className="min-h-screen bg-[#F8FAFC] text-slate-900 py-8 sm:py-12 px-4 sm:px-6">
      <div className="max-w-7xl mx-auto space-y-8">
        {/* Clean White Header */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div className="space-y-1.5">
            <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-[#FF6B1A] bg-orange-50 border border-orange-200 px-3 py-1 rounded-full">
              <ShoppingBag className="w-3.5 h-3.5" /> Store Catalog
            </span>
            <h1 className="text-3xl sm:text-4xl font-black text-[#1E1B7A] tracking-tight">
              Our Products
            </h1>
            <p className="text-slate-600 text-xs sm:text-sm max-w-xl">
              Phones, accessories, LED bulbs, and custom jerseys ready to order.
            </p>
          </div>
          <div className="bg-white border border-slate-200 rounded-2xl px-4 py-2.5 shadow-xs text-xs font-bold text-[#1E1B7A] w-fit">
            {formattedProducts.length} Items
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
