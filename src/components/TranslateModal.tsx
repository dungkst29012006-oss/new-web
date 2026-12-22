"use client";

import React, { useEffect } from "react";
import { X, Languages, ExternalLink, Globe } from "lucide-react";
import { Article, CATEGORY_LABELS, LANGUAGE_LABELS } from "@/types/news";

interface TranslateModalProps {
  article: Article | null;
  onClose: () => void;
}

export default function TranslateModal({
  article,
  onClose,
}: TranslateModalProps) {
  useEffect(() => {
    if (!article) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [article, onClose]);

  if (!article) return null;

  const encodedUrl = encodeURIComponent(article.url);
  const translateToViUrl = `https://translate.google.com/translate?sl=auto&tl=vi&u=${encodedUrl}`;
  const translateToEnUrl = `https://translate.google.com/translate?sl=auto&tl=en&u=${encodedUrl}`;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-[2px]"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="translate-modal-title"
    >
      <div
        className="w-full max-w-md rounded-2xl bg-white dark:bg-[#1f1f1f] border border-neutral-200 dark:border-neutral-700/80 shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-start justify-between gap-3 px-5 pt-5 pb-3">
          <div className="flex items-center gap-2 text-xs font-semibold">
            <span
              className="px-2 py-0.5 rounded text-white"
              style={{ backgroundColor: article.sourceColor }}
            >
              {article.sourceName}
            </span>
            <span className="px-2 py-0.5 rounded bg-neutral-100 dark:bg-neutral-800 text-neutral-700 dark:text-neutral-300 uppercase">
              {article.language} ·{" "}
              {LANGUAGE_LABELS[article.language] || article.language}
            </span>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Đóng hộp thoại"
            className="p-1.5 -mr-1.5 -mt-1.5 rounded-full text-neutral-500 hover:bg-neutral-100 dark:hover:bg-neutral-800 hover:text-neutral-800 dark:hover:text-neutral-200 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Article Title */}
        <div className="px-5 pb-4">
          <h2
            id="translate-modal-title"
            className="text-base font-bold leading-snug text-neutral-900 dark:text-white"
          >
            {article.title}
          </h2>
          <p className="mt-1.5 text-xs text-neutral-500 dark:text-neutral-400">
            Chuyên mục: {CATEGORY_LABELS[article.category]} — Chọn cách mở bài
            viết:
          </p>
        </div>

        {/* 3 Action Buttons */}
        <div className="px-5 pb-5 space-y-2.5">
          <a
            href={translateToViUrl}
            target="_blank"
            rel="noopener noreferrer"
            onClick={onClose}
            className="w-full flex items-center justify-center gap-2.5 px-4 py-2.5 rounded-xl bg-red-600 hover:bg-red-700 text-white text-sm font-semibold transition-colors shadow-xs"
          >
            <Languages className="w-4 h-4" />
            <span>Dịch sang Tiếng Việt</span>
          </a>

          <a
            href={translateToEnUrl}
            target="_blank"
            rel="noopener noreferrer"
            onClick={onClose}
            className="w-full flex items-center justify-center gap-2.5 px-4 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold transition-colors shadow-xs"
          >
            <Globe className="w-4 h-4" />
            <span>Dịch sang Tiếng Anh</span>
          </a>

          <a
            href={article.url}
            target="_blank"
            rel="noopener noreferrer"
            onClick={onClose}
            className="w-full flex items-center justify-center gap-2.5 px-4 py-2.5 rounded-xl bg-neutral-100 hover:bg-neutral-200 dark:bg-[#2d2d2d] dark:hover:bg-[#3a3a3a] text-neutral-800 dark:text-neutral-100 text-sm font-medium transition-colors"
          >
            <ExternalLink className="w-4 h-4" />
            <span>Mở trang gốc</span>
          </a>
        </div>
      </div>
    </div>
  );
}
