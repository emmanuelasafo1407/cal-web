/**
 * Extracts a safe, valid image URL string from Prisma's `imageUrls` Json field.
 */
export function resolveProductImageUrl(rawImageUrls: unknown): string {
  const fallback = "/shop-day.jpeg";
  if (!rawImageUrls) return fallback;

  let extracted = "";
  if (typeof rawImageUrls === "string") {
    try {
      const parsed = JSON.parse(rawImageUrls);
      if (Array.isArray(parsed) && parsed.length > 0 && typeof parsed[0] === "string") {
        extracted = parsed[0];
      } else if (typeof parsed === "string") {
        extracted = parsed;
      }
    } catch {
      extracted = rawImageUrls;
    }
  } else if (Array.isArray(rawImageUrls) && rawImageUrls.length > 0) {
    extracted = String(rawImageUrls[0] || "");
  }

  const cleaned = extracted.trim();
  if (!cleaned || cleaned === "undefined" || cleaned === "null") {
    return fallback;
  }

  if (cleaned.startsWith("/") || cleaned.startsWith("http://") || cleaned.startsWith("https://")) {
    return cleaned;
  }

  return `/${cleaned}`;
}

/**
 * Maps internal category tokens into crisp floating-card labels and text/dot accents.
 */
export function getCategoryMeta(category: string): {
  label: string;
  badgeBg: string;
  badgeText: string;
  dotColor: string;
} {
  const key = (category || "").toLowerCase();
  const map: Record<
    string,
    { label: string; badgeBg: string; badgeText: string; dotColor: string }
  > = {
    hardware: {
      label: "Phones & Gadgets",
      badgeBg: "bg-white border-slate-200 shadow-[0_4px_12px_-4px_rgba(15,23,42,0.12)]",
      badgeText: "text-sky-700",
      dotColor: "bg-sky-600",
    },
    electronics: {
      label: "Accessories & Chargers",
      badgeBg: "bg-white border-slate-200 shadow-[0_4px_12px_-4px_rgba(15,23,42,0.12)]",
      badgeText: "text-[#1E1B7A]",
      dotColor: "bg-[#1E1B7A]",
    },
    acoustics: {
      label: "Sound Systems",
      badgeBg: "bg-white border-slate-200 shadow-[0_4px_12px_-4px_rgba(15,23,42,0.12)]",
      badgeText: "text-violet-700",
      dotColor: "bg-violet-600",
    },
    lighting: {
      label: "LED Lighting",
      badgeBg: "bg-white border-slate-200 shadow-[0_4px_12px_-4px_rgba(15,23,42,0.12)]",
      badgeText: "text-amber-700",
      dotColor: "bg-amber-500",
    },
    apparel: {
      label: "Custom Jerseys",
      badgeBg: "bg-white border-slate-200 shadow-[0_4px_12px_-4px_rgba(15,23,42,0.12)]",
      badgeText: "text-[#FF6B1A]",
      dotColor: "bg-[#FF6B1A]",
    },
    fabrics: {
      label: "Fabrics & Wear",
      badgeBg: "bg-white border-slate-200 shadow-[0_4px_12px_-4px_rgba(15,23,42,0.12)]",
      badgeText: "text-emerald-700",
      dotColor: "bg-emerald-600",
    },
  };

  return (
    map[key] || {
      label: category || "Store Item",
      badgeBg: "bg-white border-slate-200 shadow-[0_4px_12px_-4px_rgba(15,23,42,0.12)]",
      badgeText: "text-slate-700",
      dotColor: "bg-slate-600",
    }
  );
}
