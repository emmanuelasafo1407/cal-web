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
    <main className="min-h-screen bg-[#F8FAFC] text-slate-900 py-10 sm:py-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 text-center space-y-3 mb-8 sm:mb-10 animate-fade-in-up">
        <span className="inline-block text-[11px] font-bold uppercase tracking-wider text-violet-700 bg-violet-50 border border-violet-200 px-3.5 py-1 rounded-full">
          Our Work
        </span>
        <h1 className="text-3xl sm:text-5xl font-black text-[#1E1B7A] tracking-tight leading-tight">
          Graphics, Videos &amp; Laptop Skins
        </h1>
        <p className="text-slate-600 text-xs sm:text-sm max-w-xl mx-auto leading-relaxed">
          Browse our flyers, banners, videos, and before-and-after laptop skin designs. Click any card to view full details.
        </p>
      </div>

      <PortfolioShowcase initialItems={formattedItems} />
    </main>
  );
}
