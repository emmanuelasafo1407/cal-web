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
 * Maps internal category tokens into friendly storefront display labels and badge colors.
 */
export function getCategoryMeta(category: string): {
  label: string;
  badgeBg: string;
  badgeText: string;
} {
  const key = (category || "").toLowerCase();
  const map: Record<string, { label: string; badgeBg: string; badgeText: string }> = {
    hardware: {
      label: "Phones & Gadgets",
      badgeBg: "bg-sky-50 border-sky-200/80",
      badgeText: "text-sky-700",
    },
    electronics: {
      label: "Accessories & Chargers",
      badgeBg: "bg-indigo-50 border-indigo-200/80",
      badgeText: "text-[#1E1B7A]",
    },
    acoustics: {
      label: "Sound Systems",
      badgeBg: "bg-violet-50 border-violet-200/80",
      badgeText: "text-violet-700",
    },
    lighting: {
      label: "LED Lighting",
      badgeBg: "bg-amber-50 border-amber-200/80",
      badgeText: "text-amber-700",
    },
    apparel: {
      label: "Custom Jerseys",
      badgeBg: "bg-orange-50 border-orange-200/80",
      badgeText: "text-[#FF6B1A]",
    },
    fabrics: {
      label: "Fabrics & Wear",
      badgeBg: "bg-emerald-50 border-emerald-200/80",
      badgeText: "text-emerald-700",
    },
  };

  return (
    map[key] || {
      label: category || "Store Item",
      badgeBg: "bg-slate-100 border-slate-200",
      badgeText: "text-slate-700",
    }
  );
}
