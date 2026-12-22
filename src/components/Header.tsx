"use client";

import React from "react";
import {
  Menu,
  Search,
  X,
  RefreshCw,
  Sun,
  Moon,
  Newspaper,
} from "lucide-react";

interface HeaderProps {
  searchQuery: string;
  onSearchChange: (value: string) => void;
  onToggleSidebar: () => void;
  onRefresh: () => void;
  isRefreshing: boolean;
  isDark: boolean;
  onToggleDark: () => void;
  onLogoClick: () => void;
}

export default function Header({
  searchQuery,
  onSearchChange,
  onToggleSidebar,
  onRefresh,
  isRefreshing,
  isDark,
  onToggleDark,
  onLogoClick,
}: HeaderProps) {
  return (
    <header className="sticky top-0 z-40 h-14 w-full bg-white/95 dark:bg-[#0f0f0f]/95 backdrop-blur-md border-b border-neutral-200/70 dark:border-neutral-800/80 px-3 sm:px-4 flex items-center justify-between gap-2 sm:gap-4">
      {/* Left: Menu + Logo */}
      <div className="flex items-center gap-2 sm:gap-3 shrink-0">
        <button
          type="button"
          onClick={onToggleSidebar}
          aria-label="Thu gọn hoặc mở rộng menu"
          className="p-2 rounded-full hover:bg-neutral-100 dark:hover:bg-neutral-800 text-neutral-700 dark:text-neutral-200 transition-colors cursor-pointer"
        >
          <Menu className="w-5 h-5" />
        </button>

        <button
          type="button"
          onClick={onLogoClick}
          className="flex items-center gap-1.5 group cursor-pointer"
          title="Về trang chủ NewsTube"
        >
          <span className="flex items-center justify-center w-8 h-6 rounded-lg bg-[#FF0000] text-white shadow-sm group-hover:bg-[#e60000] transition-colors">
            <Newspaper className="w-4 h-4 stroke-[2.2]" />
          </span>
          <span className="text-[18px] font-bold tracking-tight text-neutral-900 dark:text-white leading-none">
            NewsTube
          </span>
          <span className="hidden sm:inline-block text-[10px] font-medium text-neutral-500 dark:text-neutral-400 self-start -mt-0.5">
            VN
          </span>
        </button>
      </div>

      {/* Center: YouTube-style Search Bar */}
      <div className="flex-1 max-w-xl mx-auto">
        <div className="relative flex items-center w-full">
          <div className="relative flex items-center w-full rounded-full border border-neutral-300 dark:border-neutral-700 bg-neutral-50 dark:bg-[#121212] focus-within:border-blue-500 dark:focus-within:border-blue-500 focus-within:bg-white dark:focus-within:bg-[#121212] transition-colors overflow-hidden">
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder="Tìm kiếm tiêu đề bài viết..."
              aria-label="Tìm kiếm tiêu đề bài viết"
              className="w-full bg-transparent pl-4 pr-8 py-1.5 sm:py-2 text-sm text-neutral-900 dark:text-neutral-100 placeholder:text-neutral-500 dark:placeholder:text-neutral-400 focus:outline-none"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => onSearchChange("")}
                aria-label="Xóa từ khóa tìm kiếm"
                className="p-1.5 mr-1 rounded-full text-neutral-500 hover:text-neutral-800 dark:hover:text-neutral-200 hover:bg-neutral-200/70 dark:hover:bg-neutral-800 transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            )}
            <div className="h-full px-3.5 sm:px-4 py-2 bg-neutral-100 dark:bg-[#222222] border-l border-neutral-300 dark:border-neutral-700 text-neutral-600 dark:text-neutral-300 flex items-center justify-center">
              <Search className="w-4 h-4" />
            </div>
          </div>
        </div>
      </div>

      {/* Right: Refresh + Dark Mode Toggle */}
      <div className="flex items-center gap-1 sm:gap-2 shrink-0">
        <button
          type="button"
          onClick={onRefresh}
          disabled={isRefreshing}
          title="Làm mới tin tức"
          aria-label="Làm mới tin tức"
          className="flex items-center gap-1.5 px-2.5 sm:px-3 py-2 rounded-full text-sm font-medium text-neutral-700 dark:text-neutral-200 hover:bg-neutral-100 dark:hover:bg-neutral-800 disabled:opacity-60 transition-colors cursor-pointer"
        >
          <RefreshCw
            className={`w-4 h-4 ${isRefreshing ? "animate-spin text-red-500" : ""}`}
          />
          <span className="hidden md:inline">Làm mới</span>
        </button>

        <button
          type="button"
          onClick={onToggleDark}
          title={isDark ? "Chuyển sang chế độ Sáng" : "Chuyển sang chế độ Tối"}
          aria-label={
            isDark ? "Chuyển sang chế độ Sáng" : "Chuyển sang chế độ Tối"
          }
          className="p-2 rounded-full text-neutral-700 dark:text-neutral-200 hover:bg-neutral-100 dark:hover:bg-neutral-800 transition-colors cursor-pointer"
        >
          {isDark ? (
            <Sun className="w-5 h-5 text-amber-400" />
          ) : (
            <Moon className="w-5 h-5" />
          )}
        </button>
      </div>
    </header>
  );
}
