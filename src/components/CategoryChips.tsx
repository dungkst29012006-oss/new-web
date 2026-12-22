"use client";

import React, { useRef, useState, useEffect, useCallback } from "react";
import {
  Globe,
  Newspaper,
  RotateCcw,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import {
  CATEGORY_LABELS,
  CATEGORY_ORDER,
  CategoryFilter,
  LANGUAGE_LABELS,
  LanguageCode,
} from "@/types/news";

interface CategoryChipsProps {
  activeCategory: CategoryFilter;
  onSelectCategory: (category: CategoryFilter) => void;
  selectedLanguage: string;
  onSelectLanguage: (lang: string) => void;
  selectedSource: string;
  onSelectSource: (source: string) => void;
  availableLanguages: LanguageCode[];
  availableSources: string[];
  hasActiveFilters: boolean;
  onResetFilters: () => void;
}

const CHIPS: Array<{ id: CategoryFilter; label: string }> = [
  { id: "all", label: "Tất cả" },
  ...CATEGORY_ORDER.map((id) => ({ id, label: CATEGORY_LABELS[id] })),
];

export default function CategoryChips({
  activeCategory,
  onSelectCategory,
  selectedLanguage,
  onSelectLanguage,
  selectedSource,
  onSelectSource,
  availableLanguages,
  availableSources,
  hasActiveFilters,
  onResetFilters,
}: CategoryChipsProps) {
  const scrollRef = useRef<HTMLDivElement | null>(null);
  const chipRefs = useRef<Record<string, HTMLButtonElement | null>>({});
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(false);

  const updateScrollButtons = useCallback(() => {
    const el = scrollRef.current;
    if (!el) return;
    setCanScrollLeft(el.scrollLeft > 4);
    setCanScrollRight(el.scrollLeft + el.clientWidth < el.scrollWidth - 4);
  }, []);

  useEffect(() => {
    const el = scrollRef.current;
    if (!el) return;

    updateScrollButtons();
    const ro = new ResizeObserver(() => updateScrollButtons());
    ro.observe(el);

    el.addEventListener("scroll", updateScrollButtons, { passive: true });
    return () => {
      ro.disconnect();
      el.removeEventListener("scroll", updateScrollButtons);
    };
  }, [updateScrollButtons]);

  // Smoothly bring active chip into view when changed (e.g. via Sidebar)
  useEffect(() => {
    const activeEl = chipRefs.current[activeCategory];
    if (activeEl) {
      activeEl.scrollIntoView({
        behavior: "smooth",
        block: "nearest",
        inline: "center",
      });
    }
  }, [activeCategory]);

  const scrollByAmount = (direction: "left" | "right") => {
    const el = scrollRef.current;
    if (!el) return;
    const distance = Math.max(260, Math.floor(el.clientWidth * 0.6));
    el.scrollBy({
      left: direction === "left" ? -distance : distance,
      behavior: "smooth",
    });
  };

  return (
    <div className="sticky top-14 z-30 bg-white/95 dark:bg-[#0f0f0f]/95 backdrop-blur-md border-b border-neutral-200/60 dark:border-neutral-800/60 px-4 sm:px-6 py-2.5 space-y-2.5">
      {/* Row 1: YouTube-style Horizontal Category Chips with Left/Right Scroll Arrows */}
      <div className="relative flex items-center">
        {/* Left Arrow + Fade Gradient (Desktop) */}
        {canScrollLeft && (
          <div className="hidden sm:flex items-center absolute left-0 top-0 bottom-0 z-10 pr-6 bg-gradient-to-r from-white via-white/95 to-transparent dark:from-[#0f0f0f] dark:via-[#0f0f0f]/95 dark:to-transparent">
            <button
              type="button"
              onClick={() => scrollByAmount("left")}
              aria-label="Cuộn danh mục sang trái"
              className="w-8 h-8 rounded-full flex items-center justify-center bg-white dark:bg-[#0f0f0f] hover:bg-neutral-100 dark:hover:bg-[#272727] text-neutral-700 dark:text-neutral-200 shadow-xs border border-neutral-200/70 dark:border-neutral-800 transition-colors cursor-pointer"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
          </div>
        )}

        {/* Scrollable Chips Container */}
        <div
          ref={scrollRef}
          className="flex items-center gap-2 overflow-x-auto no-scrollbar scroll-smooth py-0.5 w-full"
        >
          {CHIPS.map((chip) => {
            const isActive = activeCategory === chip.id;
            return (
              <button
                key={chip.id}
                ref={(node) => {
                  chipRefs.current[chip.id] = node;
                }}
                type="button"
                onClick={() => onSelectCategory(chip.id)}
                className={`px-3.5 py-1.5 rounded-lg text-sm font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                  isActive
                    ? "bg-[#0f0f0f] text-white dark:bg-[#f1f1f1] dark:text-[#0f0f0f]"
                    : "bg-neutral-100 text-neutral-800 hover:bg-neutral-200 dark:bg-[#272727] dark:text-neutral-100 dark:hover:bg-[#3f3f3f]"
                }`}
              >
                {chip.label}
              </button>
            );
          })}
        </div>

        {/* Right Arrow + Fade Gradient (Desktop) */}
        {canScrollRight && (
          <div className="hidden sm:flex items-center absolute right-0 top-0 bottom-0 z-10 pl-6 bg-gradient-to-l from-white via-white/95 to-transparent dark:from-[#0f0f0f] dark:via-[#0f0f0f]/95 dark:to-transparent">
            <button
              type="button"
              onClick={() => scrollByAmount("right")}
              aria-label="Cuộn danh mục sang phải"
              className="w-8 h-8 rounded-full flex items-center justify-center bg-white dark:bg-[#0f0f0f] hover:bg-neutral-100 dark:hover:bg-[#272727] text-neutral-700 dark:text-neutral-200 shadow-xs border border-neutral-200/70 dark:border-neutral-800 transition-colors cursor-pointer"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        )}
      </div>

      {/* Row 2: Compact Language & Source Quick Filters */}
      <div className="flex items-center flex-wrap gap-2">
        <div className="relative flex items-center">
          <Globe className="w-3.5 h-3.5 text-neutral-500 dark:text-neutral-400 absolute left-2.5 pointer-events-none" />
          <select
            value={selectedLanguage}
            onChange={(e) => onSelectLanguage(e.target.value)}
            aria-label="Lọc theo ngôn ngữ"
            className="pl-7 pr-6 py-1 rounded-lg text-xs font-medium bg-neutral-100 dark:bg-[#272727] text-neutral-800 dark:text-neutral-100 border border-transparent hover:bg-neutral-200/80 dark:hover:bg-[#363636] focus:outline-none focus:ring-2 focus:ring-blue-500/50 cursor-pointer"
          >
            <option value="all">Mọi ngôn ngữ</option>
            {availableLanguages.map((lang) => (
              <option key={lang} value={lang}>
                {lang.toUpperCase()} — {LANGUAGE_LABELS[lang] || lang}
              </option>
            ))}
          </select>
        </div>

        <div className="relative flex items-center">
          <Newspaper className="w-3.5 h-3.5 text-neutral-500 dark:text-neutral-400 absolute left-2.5 pointer-events-none" />
          <select
            value={selectedSource}
            onChange={(e) => onSelectSource(e.target.value)}
            aria-label="Lọc theo nguồn báo"
            className="pl-7 pr-6 py-1 rounded-lg text-xs font-medium bg-neutral-100 dark:bg-[#272727] text-neutral-800 dark:text-neutral-100 border border-transparent hover:bg-neutral-200/80 dark:hover:bg-[#363636] focus:outline-none focus:ring-2 focus:ring-blue-500/50 cursor-pointer max-w-[180px]"
          >
            <option value="all">Mọi nguồn báo</option>
            {availableSources.map((source) => (
              <option key={source} value={source}>
                {source}
              </option>
            ))}
          </select>
        </div>

        {hasActiveFilters && (
          <button
            type="button"
            onClick={onResetFilters}
            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-medium text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/40 transition-colors cursor-pointer"
            title="Đặt lại bộ lọc"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Đặt lại</span>
          </button>
        )}
      </div>
    </div>
  );
}
