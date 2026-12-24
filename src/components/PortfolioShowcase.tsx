"use client";

import { useState } from "react";
import Image from "next/image";
import { X, ExternalLink, MessageCircle, Play, ArrowRight } from "lucide-react";

export interface PortfolioItem {
  id: string;
  title: string;
  description: string | null;
  category: string;
  imageUrlBefore: string | null;
  imageUrlAfter: string;
  videoUrl: string | null;
}

export interface ShowcaseProps {
  initialItems: PortfolioItem[];
}

export default function PortfolioShowcase({ initialItems }: ShowcaseProps) {
  const [activeTab, setActiveTab] = useState("all");
  const [selectedItem, setSelectedItem] = useState<PortfolioItem | null>(null);

  const filteredItems = (initialItems || []).filter(
    (item) => activeTab === "all" || item.category === activeTab
  );

  return (
    <div className="space-y-10">
      {/* Floating White Filter Pills */}
      <div className="inline-flex flex-wrap justify-center gap-2 bg-white border border-indigo-100/80 shadow-sm p-2 rounded-3xl sm:rounded-full mx-auto">
        {[
          { id: "all", label: "All Works" },
          { id: "graphics", label: "Graphic Design" },
          { id: "video", label: "Video Editing" },
          { id: "stickers", label: "Laptop Skins (Before/After)" },
        ].map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setActiveTab(tab.id)}
            className={`px-4 sm:px-5 py-2 rounded-full text-xs font-extrabold transition duration-200 btn-press ${
              activeTab === tab.id
                ? "bg-[#1E1B7A] text-white shadow-md"
                : "bg-transparent text-slate-600 hover:bg-orange-50 hover:text-[#FF6B1A]"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Floating Portfolio Grid */}
      {filteredItems.length === 0 ? (
        <div className="floating-card rounded-3xl text-center py-16 text-slate-500 text-xs font-bold uppercase tracking-widest">
          No showroom items posted here yet.
        </div>
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-7 text-left">
          {filteredItems.map((item) => (
            <div
              key={item.id}
              onClick={() => setSelectedItem(item)}
              className="floating-card rounded-[28px] p-4 space-y-4 group cursor-pointer flex flex-col justify-between"
            >
              {/* Media Preview */}
              <div className="space-y-4">
                {item.category === "stickers" && item.imageUrlBefore ? (
                  <div className="grid grid-cols-2 gap-2 relative h-48 rounded-2xl overflow-hidden bg-slate-100">
                    <div className="relative w-full h-full">
                      <Image
                        src={item.imageUrlBefore}
                        alt="Before Wrap"
                        fill
                        className="object-cover group-hover:scale-105 transition duration-500"
                      />
                      <span className="absolute bottom-2 left-2 bg-slate-900/80 text-white font-black text-[9px] uppercase px-2 py-0.5 rounded-full">
                        Before
                      </span>
                    </div>
                    <div className="relative w-full h-full">
                      <Image
                        src={item.imageUrlAfter}
                        alt="After Wrap"
                        fill
                        className="object-cover group-hover:scale-105 transition duration-500"
                      />
                      <span className="absolute bottom-2 right-2 bg-[#FF6B1A] text-white font-black text-[9px] uppercase px-2 py-0.5 rounded-full">
                        After
                      </span>
                    </div>
                  </div>
                ) : (
                  <div className="relative h-48 rounded-2xl overflow-hidden bg-slate-100 border border-slate-100">
                    <Image
                      src={item.imageUrlAfter}
                      alt={item.title}
                      fill
                      className="object-cover group-hover:scale-105 transition duration-500"
                    />
                    {item.category === "video" && (
                      <div className="absolute inset-0 flex items-center justify-center bg-slate-900/30 group-hover:bg-slate-900/15 transition">
                        <span className="w-12 h-12 rounded-full bg-white/95 text-[#1E1B7A] shadow-lg flex items-center justify-center">
                          <Play className="w-5 h-5 fill-current ml-0.5" />
                        </span>
                      </div>
                    )}
                  </div>
                )}

                <div>
                  <span
                    className={`inline-block text-[10px] font-extrabold px-2.5 py-0.5 rounded-full border ${
                      item.category === "stickers"
                        ? "bg-sky-50 text-sky-700 border-sky-200"
                        : item.category === "video"
                        ? "bg-orange-50 text-[#FF6B1A] border-orange-200"
                        : "bg-violet-50 text-violet-700 border-violet-200"
                    }`}
                  >
                    {item.category === "stickers"
                      ? "Laptop Skin Wrap"
                      : item.category === "video"
                      ? "Video Project"
                      : "Graphic Design"}
                  </span>
                  <h4 className="text-base font-black text-[#1E1B7A] mt-2 group-hover:text-[#FF6B1A] transition">
                    {item.title}
                  </h4>
                  {item.description && (
                    <p className="text-slate-500 text-xs leading-relaxed line-clamp-2 mt-1">
                      {item.description}
                    </p>
                  )}
                </div>
              </div>

              <div className="pt-3 border-t border-slate-100 flex justify-between items-center text-[11px] font-extrabold text-[#1E1B7A]">
                <span>View Project</span>
                <span className="w-7 h-7 rounded-full bg-indigo-50 group-hover:bg-[#FF6B1A] group-hover:text-white flex items-center justify-center transition">
                  <ArrowRight className="w-3.5 h-3.5" />
                </span>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Bright White Lightbox Modal */}
      {selectedItem && (
        <div
          onClick={() => setSelectedItem(null)}
          className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4 md:p-8 animate-fade-in"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-white border border-indigo-100 rounded-[32px] max-w-4xl w-full max-h-[90vh] overflow-y-auto shadow-2xl space-y-6 p-6 md:p-8 relative text-left animate-scale-in"
          >
            <button
              type="button"
              onClick={() => setSelectedItem(null)}
              className="absolute top-6 right-6 p-2 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-600 transition"
            >
              <X className="w-5 h-5" />
            </button>

            <div>
              <span className="text-[10px] font-extrabold uppercase tracking-wider text-violet-700 bg-violet-50 px-3 py-1 rounded-full border border-violet-200">
                {selectedItem.category === "stickers"
                  ? "Laptop Skin Wrap"
                  : selectedItem.category === "video"
                  ? "Video Production"
                  : "Graphic Design"}
              </span>
              <h2 className="text-2xl sm:text-3xl font-black text-[#1E1B7A] tracking-tight mt-3">
                {selectedItem.title}
              </h2>
            </div>

            {selectedItem.category === "stickers" && selectedItem.imageUrlBefore ? (
              <div className="grid md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <span className="text-xs font-extrabold uppercase tracking-wider text-slate-500">
                    Before Wrap
                  </span>
                  <div className="relative aspect-[4/3] rounded-2xl overflow-hidden border border-slate-200 bg-slate-50">
                    <Image
                      src={selectedItem.imageUrlBefore}
                      alt="Before wrap"
                      fill
                      className="object-contain"
                    />
                  </div>
                </div>
                <div className="space-y-2">
                  <span className="text-xs font-extrabold uppercase tracking-wider text-[#FF6B1A]">
                    After Custom Wrap
                  </span>
                  <div className="relative aspect-[4/3] rounded-2xl overflow-hidden border border-orange-200 bg-slate-50">
                    <Image
                      src={selectedItem.imageUrlAfter}
                      alt="After wrap"
                      fill
                      className="object-contain"
                    />
                  </div>
                </div>
              </div>
            ) : selectedItem.category === "video" && selectedItem.videoUrl ? (
              <div className="relative aspect-video rounded-2xl overflow-hidden bg-slate-900 border border-slate-200">
                <video
                  src={selectedItem.videoUrl}
                  controls
                  autoPlay
                  className="w-full h-full object-contain"
                />
              </div>
            ) : (
              <div className="relative aspect-[16/10] sm:aspect-[16/9] w-full rounded-2xl overflow-hidden bg-slate-50 border border-slate-200">
                <Image
                  src={selectedItem.imageUrlAfter}
                  alt={selectedItem.title}
                  fill
                  className="object-contain"
                  priority
                />
              </div>
            )}

            {selectedItem.description && (
              <div className="bg-slate-50 border border-slate-200/80 rounded-2xl p-5 space-y-1.5">
                <p className="text-[10px] font-extrabold uppercase tracking-wider text-[#FF6B1A]">
                  Project Overview
                </p>
                <p className="text-sm text-slate-600 leading-relaxed whitespace-pre-line">
                  {selectedItem.description}
                </p>
              </div>
            )}

            <div className="pt-3 flex flex-wrap justify-between items-center gap-4 border-t border-slate-100">
              <a
                href={selectedItem.imageUrlAfter}
                target="_blank"
                rel="noopener noreferrer"
                className="text-xs font-bold text-slate-500 hover:text-[#1E1B7A] flex items-center gap-1.5 transition"
              >
                <ExternalLink className="w-3.5 h-3.5" /> Open Full Image
              </a>

              <a
                href={`https://wa.me/233557334886?text=Hello%20Constant%20A.%20Liberty%20Ventures,%20I'm%20interested%20in%20a%20project%20similar%20to%20"${encodeURIComponent(
                  selectedItem.title
                )}"!`}
                target="_blank"
                rel="noopener noreferrer"
                className="bg-gradient-to-r from-[#1E1B7A] to-[#4F46E5] hover:from-[#FF6B1A] hover:to-[#F59E0B] text-white font-extrabold text-xs uppercase px-6 py-3.5 rounded-full shadow-md transition flex items-center gap-2 btn-press"
              >
                <MessageCircle className="w-4 h-4" /> Request Similar Design
              </a>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
