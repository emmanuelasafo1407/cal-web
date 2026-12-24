import { db } from "@/lib/db";
import PortfolioShowcase, { PortfolioItem } from "@/components/PortfolioShowcase";

export const revalidate = 0;

interface DbPortfolioRecord {
  id: string;
  title: string;
  description?: string | null;
  category?: string | null;
  imageUrlBefore?: string | null;
  imageUrlAfter?: string | null;
  imageUrl?: string | null;
  videoUrl?: string | null;
}

export default async function PortfolioShowroomPage() {
  const rawItems = await db.portfolioItem.findMany({
    orderBy: { createdAt: "desc" },
  });

  const formattedItems: PortfolioItem[] = (rawItems as DbPortfolioRecord[]).map((item) => ({
    id: item.id,
    title: item.title,
    description: item.description ?? null,
    category:
      item.category === "flyers" || item.category === "branding"
        ? "graphics"
        : item.category === "videos"
        ? "video"
        : item.category === "skins"
        ? "stickers"
        : item.category || "graphics",
    imageUrlBefore: item.imageUrlBefore ?? null,
    imageUrlAfter: item.imageUrlAfter || item.imageUrl || "/bg-evening.jpeg",
    videoUrl: item.videoUrl ?? null,
  }));

  return (
    <main className="min-h-screen bg-[#F8FAFC] text-slate-900 py-10 sm:py-16 px-4 sm:px-6 relative overflow-hidden">
      <div className="absolute -top-20 -left-20 w-96 h-96 bg-violet-100/60 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute top-1/3 -right-20 w-96 h-96 bg-sky-100/60 rounded-full blur-3xl pointer-events-none" />

      <div className="max-w-7xl mx-auto relative z-10 space-y-10 text-center">
        <div className="space-y-3 max-w-2xl mx-auto animate-fade-in-up">
          <span className="inline-block text-[10px] font-extrabold uppercase tracking-widest text-violet-700 bg-violet-50 border border-violet-200/70 px-3.5 py-1.5 rounded-full">
            Creative Showroom
          </span>
          <h1 className="text-3xl sm:text-5xl font-black text-[#1E1B7A] tracking-tight leading-tight">
            Visual Graphics, Videos &amp;{" "}
            <span className="bg-gradient-to-r from-[#6D28D9] to-[#FF6B1A] bg-clip-text text-transparent">
              Laptop Skins
            </span>
          </h1>
          <p className="text-slate-500 text-xs sm:text-sm leading-relaxed">
            Browse our recent event flyers, brand designs, promotional video edits, and before-and-after laptop skin wraps.
          </p>
        </div>

        <PortfolioShowcase initialItems={formattedItems} />
      </div>
    </main>
  );
}
