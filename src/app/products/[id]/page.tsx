import { db } from "@/lib/db";
import { notFound } from "next/navigation";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { resolveProductImageUrl } from "@/lib/productUtils";
import ProductDetailClient from "./ProductDetailClient";

export const revalidate = 0;

interface PageProps {
  params: Promise<{
    id: string;
  }>;
}

export default async function ProductDetailPage({ params }: PageProps) {
  const { id } = await params;

  const product = await db.product.findUnique({
    where: { id },
  });

  if (!product) {
    notFound();
  }

  const formattedProduct = {
    id: product.id,
    title: product.title,
    description: product.description || "",
    price: Number(product.price),
    category: product.category,
    stockQuantity: product.stockQuantity,
    imageUrl: resolveProductImageUrl(product.imageUrls),
    isCustomizable: product.isCustomizable || product.category.toLowerCase() === "apparel",
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-slate-900 py-8 sm:py-12 px-4 sm:px-6 relative overflow-hidden">
      <div className="absolute -top-20 -right-20 w-80 h-80 bg-indigo-100/50 rounded-full blur-3xl pointer-events-none" />
      <div className="max-w-5xl mx-auto relative z-10 space-y-6">
        <Link
          href="/products"
          className="inline-flex items-center gap-2 bg-white border border-slate-200 hover:border-[#1E1B7A] text-[#1E1B7A] font-extrabold text-xs px-4 py-2.5 rounded-full shadow-xs transition btn-press"
        >
          <ArrowLeft className="w-3.5 h-3.5" /> Back to Products
        </Link>

        <ProductDetailClient product={formattedProduct} />
      </div>
    </div>
  );
}
