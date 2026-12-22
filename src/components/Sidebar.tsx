"use client";

import React from "react";
import {
  Home,
  TrendingUp,
  Landmark,
  Users,
  Globe2,
  Cpu,
  Rocket,
  HeartPulse,
  GraduationCap,
  Trophy,
  Film,
  Leaf,
  Bookmark,
  X,
} from "lucide-react";
import { CategoryFilter } from "@/types/news";

export interface SourceSummary {
  name: string;
  shortName: string;
  color: string;
  language: string;
  count: number;
}

interface SidebarProps {
  isCollapsed: boolean;
  isMobileOpen: boolean;
  onCloseMobile: () => void;
  activeCategory: CategoryFilter;
  onSelectCategory: (category: CategoryFilter) => void;
  savedCount: number;
  sources: SourceSummary[];
  selectedSource: string;
  onSelectSource: (sourceName: string) => void;
}

const NAV_ITEMS: Array<{
  id: CategoryFilter;
  label: string;
  shortLabel: string;
  icon: React.ComponentType<{ className?: string }>;
}> = [
  { id: "all", label: "Tất cả", shortLabel: "Tất cả", icon: Home },
  { id: "kinh-te", label: "Kinh tế", shortLabel: "Kinh tế", icon: TrendingUp },
  {
    id: "chinh-tri",
    label: "Chính trị",
    shortLabel: "Chính trị",
    icon: Landmark,
  },
  {
    id: "doi-song",
    label: "Đời sống nhân dân",
    shortLabel: "Đời sống",
    icon: Users,
  },
  {
    id: "the-gioi",
    label: "Thế giới",
    shortLabel: "Thế giới",
    icon: Globe2,
  },
  {
    id: "cong-nghe-ai",
    label: "Công nghệ & AI",
    shortLabel: "CN & AI",
    icon: Cpu,
  },
  {
    id: "khoa-hoc-vu-tru",
    label: "Khoa học & Vũ trụ",
    shortLabel: "Khoa học",
    icon: Rocket,
  },
  {
    id: "suc-khoe",
    label: "Sức khỏe",
    shortLabel: "Sức khỏe",
    icon: HeartPulse,
  },
  {
    id: "giao-duc",
    label: "Giáo dục",
    shortLabel: "Giáo dục",
    icon: GraduationCap,
  },
  {
    id: "the-thao",
    label: "Thể thao",
    shortLabel: "Thể thao",
    icon: Trophy,
  },
  {
    id: "van-hoa-giai-tri",
    label: "Văn hóa & Giải trí",
    shortLabel: "Văn hóa",
    icon: Film,
  },
  {
    id: "moi-truong-khi-hau",
    label: "Môi trường & Khí hậu",
    shortLabel: "Môi trường",
    icon: Leaf,
  },
];

export default function Sidebar({
  isCollapsed,
  isMobileOpen,
  onCloseMobile,
  activeCategory,
  onSelectCategory,
  savedCount,
  sources,
  selectedSource,
  onSelectSource,
}: SidebarProps) {
  const handleNavClick = (cat: CategoryFilter) => {
    onSelectCategory(cat);
    onCloseMobile();
  };

  const handleSourceClick = (name: string) => {
    if (selectedSource === name) {
      onSelectSource("all");
    } else {
      onSelectSource(name);
      if (activeCategory === "saved") {
        onSelectCategory("all");
      }
    }
    onCloseMobile();
  };

  const renderExpandedContent = () => (
    <div className="flex flex-col h-full py-3 px-2.5 overflow-y-auto">
      <nav className="space-y-0.5">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const isActive = activeCategory === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => handleNavClick(item.id)}
              className={`w-full flex items-center gap-3.5 px-3 py-2 rounded-xl text-sm transition-colors cursor-pointer ${
                isActive
                  ? "bg-neutral-100 dark:bg-[#272727] font-semibold text-neutral-900 dark:text-white"
                  : "text-neutral-700 dark:text-neutral-300 hover:bg-neutral-100/80 dark:hover:bg-[#272727]/60"
              }`}
            >
              <Icon
                className={`w-5 h-5 shrink-0 ${
                  isActive ? "text-red-600 dark:text-red-500" : ""
                }`}
              />
              <span className="truncate">{item.label}</span>
            </button>
          );
        })}
      </nav>

      <hr className="my-3 border-neutral-200 dark:border-neutral-800" />

      {/* Bookmarks section */}
      <button
        type="button"
        onClick={() => handleNavClick("saved")}
        className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-sm transition-colors cursor-pointer ${
          activeCategory === "saved"
            ? "bg-neutral-100 dark:bg-[#272727] font-semibold text-neutral-900 dark:text-white"
            : "text-neutral-700 dark:text-neutral-300 hover:bg-neutral-100/80 dark:hover:bg-[#272727]/60"
        }`}
      >
        <span className="flex items-center gap-3.5 min-w-0">
          <Bookmark
            className={`w-5 h-5 shrink-0 ${
              activeCategory === "saved"
                ? "text-red-600 dark:text-red-500 fill-current"
                : ""
            }`}
          />
          <span className="truncate">Bài đã lưu</span>
        </span>
        {savedCount > 0 && (
          <span className="px-2 py-0.5 text-xs font-semibold rounded-full bg-neutral-200 dark:bg-neutral-700 text-neutral-800 dark:text-neutral-100">
            {savedCount}
          </span>
        )}
      </button>

      {/* Sources list (like YouTube Subscriptions) */}
      {sources.length > 0 && (
        <>
          <hr className="my-3 border-neutral-200 dark:border-neutral-800" />
          <div className="px-3 mb-2 text-xs font-semibold uppercase tracking-wider text-neutral-500 dark:text-neutral-400">
            Nguồn báo ({sources.length})
          </div>
          <div className="space-y-0.5">
            {sources.map((src) => {
              const isSelected = selectedSource === src.name;
              return (
                <button
                  key={src.name}
                  type="button"
                  onClick={() => handleSourceClick(src.name)}
                  className={`w-full flex items-center justify-between gap-2 px-3 py-2 rounded-xl text-sm transition-colors cursor-pointer ${
                    isSelected
                      ? "bg-neutral-100 dark:bg-[#272727] font-semibold text-neutral-900 dark:text-white"
                      : "text-neutral-700 dark:text-neutral-300 hover:bg-neutral-100/80 dark:hover:bg-[#272727]/60"
                  }`}
                >
                  <span className="flex items-center gap-3 min-w-0">
                    <span
                      className="w-6 h-6 rounded-full text-[10px] font-bold text-white flex items-center justify-center shrink-0"
                      style={{ backgroundColor: src.color }}
                    >
                      {src.shortName.slice(0, 3)}
                    </span>
                    <span className="truncate">{src.name}</span>
                  </span>
                  <span className="text-[11px] font-medium text-neutral-400 uppercase shrink-0">
                    {src.language}
                  </span>
                </button>
              );
            })}
          </div>
        </>
      )}
    </div>
  );

  return (
    <>
      {/* Desktop Sidebar */}
      <aside
        className={`hidden lg:block sticky top-14 h-[calc(100vh-3.5rem)] shrink-0 bg-white dark:bg-[#0f0f0f] border-r border-neutral-200/60 dark:border-neutral-800/60 transition-all duration-200 ${
          isCollapsed ? "w-[74px]" : "w-60"
        }`}
      >
        {isCollapsed ? (
          <div className="flex flex-col items-center h-full py-2.5 px-1 gap-1 overflow-y-auto no-scrollbar">
            <button
              type="button"
              onClick={() => handleNavClick("saved")}
              title="Bài đã lưu"
              className={`relative w-full flex flex-col items-center justify-center gap-1 py-2.5 px-1 rounded-xl shrink-0 transition-colors cursor-pointer ${
                activeCategory === "saved"
                  ? "bg-neutral-100 dark:bg-[#272727] text-neutral-900 dark:text-white font-semibold"
                  : "text-neutral-600 dark:text-neutral-400 hover:bg-neutral-100 dark:hover:bg-[#272727]/60"
              }`}
            >
              <Bookmark
                className={`w-5 h-5 ${
                  activeCategory === "saved"
                    ? "text-red-600 dark:text-red-500 fill-current"
                    : ""
                }`}
              />
              <span className="text-[10px] leading-tight text-center">
                Đã lưu
              </span>
              {savedCount > 0 && (
                <span className="absolute top-1 right-2.5 min-w-[16px] h-4 px-1 rounded-full bg-red-600 text-white text-[10px] font-bold flex items-center justify-center">
                  {savedCount}
                </span>
              )}
            </button>

            <div className="w-8 h-px bg-neutral-200 dark:bg-neutral-800 my-0.5 shrink-0" />

            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const isActive = activeCategory === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleNavClick(item.id)}
                  title={item.label}
                  className={`w-full flex flex-col items-center justify-center gap-1 py-2.5 px-1 rounded-xl shrink-0 transition-colors cursor-pointer ${
                    isActive
                      ? "bg-neutral-100 dark:bg-[#272727] text-neutral-900 dark:text-white font-semibold"
                      : "text-neutral-600 dark:text-neutral-400 hover:bg-neutral-100 dark:hover:bg-[#272727]/60"
                  }`}
                >
                  <Icon
                    className={`w-5 h-5 ${
                      isActive ? "text-red-600 dark:text-red-500" : ""
                    }`}
                  />
                  <span className="text-[10px] leading-tight text-center line-clamp-1">
                    {item.shortLabel}
                  </span>
                </button>
              );
            })}
          </div>
        ) : (
          renderExpandedContent()
        )}
      </aside>

      {/* Mobile Drawer Sidebar */}
      {isMobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-black/50 backdrop-blur-[1px]"
            onClick={onCloseMobile}
          />
          <aside className="relative z-10 w-64 max-w-[80vw] h-full bg-white dark:bg-[#0f0f0f] shadow-2xl flex flex-col">
            <div className="h-14 px-4 flex items-center justify-between border-b border-neutral-200 dark:border-neutral-800">
              <span className="font-bold text-base text-neutral-900 dark:text-white">
                Danh mục tin
              </span>
              <button
                type="button"
                onClick={onCloseMobile}
                aria-label="Đóng menu"
                className="p-1.5 rounded-full hover:bg-neutral-100 dark:hover:bg-neutral-800 text-neutral-600 dark:text-neutral-300"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto">{renderExpandedContent()}</div>
          </aside>
        </div>
      )}
    </>
  );
}
