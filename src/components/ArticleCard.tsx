"use client";

import React, { useState } from "react";
import { Bookmark, ExternalLink, Languages, Newspaper } from "lucide-react";
import { Article, CATEGORY_LABELS } from "@/types/news";
import { formatRelativeTime } from "@/lib/time";

interface ArticleCardProps {
  article: Article;
  isSaved: boolean;
  onToggleSave: (article: Article) => void;
  onOpenTranslateModal: (article: Article) => void;
}

const LANGUAGE_BADGE_STYLES: Record<string, string> = {
  en: "bg-blue-600/90 text-white",
  vi: "bg-red-600/90 text-white",
  fr: "bg-indigo-600/90 text-white",
  de: "bg-amber-600/90 text-white",
  es: "bg-emerald-600/90 text-white",
};

export default function ArticleCard({
  article,
  isSaved,
  onToggleSave,
  onOpenTranslateModal,
}: ArticleCardProps) {
  const [imgError, setImgError] = useState(false);
  const showImage = Boolean(article.thumbnail) && !imgError;
  const isEnglish = article.language === "en";

  const handleBookmarkClick = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    onToggleSave(article);
  };

  const handleNonEnglishClick = (e: React.MouseEvent) => {
    e.preventDefault();
    onOpenTranslateModal(article);
  };

  const cardInner = (
    <div className="group flex flex-col gap-3 cursor-pointer">
      {/* 16:9 Thumbnail Container */}
      <div className="relative w-full aspect-video rounded-xl overflow-hidden bg-neutral-100 dark:bg-[#1f1f1f] ring-1 ring-black/5 dark:ring-white/5">
        {showImage ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={article.thumbnail!}
            alt={article.title}
            loading="lazy"
            referrerPolicy="no-referrer"
            onError={() => setImgError(true)}
            className="w-full h-full object-cover transition-transform duration-300 ease-out group-hover:scale-[1.03]"
          />
        ) : (
          <div
            className="w-full h-full flex flex-col items-center justify-center p-4 text-white relative overflow-hidden"
            style={{
              background: `linear-gradient(135deg, ${article.sourceColor} 0%, #18181b 100%)`,
            }}
          >
            <div className="absolute -right-6 -bottom-6 opacity-15">
              <Newspaper className="w-28 h-28" />
            </div>
            <span className="text-xl font-bold tracking-tight drop-shadow-sm">
              {article.sourceName}
            </span>
            <span className="mt-1 text-xs font-medium px-2.5 py-0.5 rounded-full bg-white/15 backdrop-blur-sm">
              {CATEGORY_LABELS[article.category]}
            </span>
          </div>
        )}

        {/* Language badge at bottom-right (like YouTube timestamp) */}
        <span
          className={`absolute bottom-2 right-2 px-1.5 py-0.5 rounded text-[11px] font-bold tracking-wide uppercase shadow-sm backdrop-blur-sm ${
            LANGUAGE_BADGE_STYLES[article.language] || "bg-black/80 text-white"
          }`}
        >
          {article.language}
        </span>

        {/* Subtle hint badge on hover */}
        <span className="absolute bottom-2 left-2 opacity-0 group-hover:opacity-100 transition-opacity duration-200 px-2 py-0.5 rounded bg-black/75 text-white text-[11px] font-medium flex items-center gap-1 backdrop-blur-sm">
          {isEnglish ? (
            <>
              <ExternalLink className="w-3 h-3" />
              <span>Mở bài gốc</span>
            </>
          ) : (
            <>
              <Languages className="w-3 h-3" />
              <span>Dịch / Mở gốc</span>
            </>
          )}
        </span>
      </div>

      {/* Info Row (YouTube style: Avatar + Title/Meta + Bookmark button) */}
      <div className="flex items-start gap-3">
        {/* Source Avatar */}
        <div
          className="w-9 h-9 rounded-full flex items-center justify-center text-[11px] font-bold text-white shrink-0 mt-0.5 shadow-xs"
          style={{ backgroundColor: article.sourceColor }}
          title={article.sourceName}
        >
          {article.sourceShortName.slice(0, 3)}
        </div>

        {/* Title & Metadata */}
        <div className="flex-1 min-w-0">
          <h3 className="text-[15px] font-semibold leading-snug text-[#0f0f0f] dark:text-[#f1f1f1] line-clamp-2 group-hover:text-blue-700 dark:group-hover:text-blue-400 transition-colors">
            {article.title}
          </h3>
          <div className="mt-1 flex flex-wrap items-center gap-x-1.5 gap-y-0.5 text-xs text-neutral-600 dark:text-neutral-400">
            <span className="font-medium text-neutral-700 dark:text-neutral-300">
              {article.sourceName}
            </span>
            <span aria-hidden="true">•</span>
            <span>{CATEGORY_LABELS[article.category]}</span>
            <span aria-hidden="true">•</span>
            <time dateTime={article.publishedAt}>
              {formatRelativeTime(article.publishedAt)}
            </time>
          </div>
        </div>

        {/* Bookmark Button */}
        <button
          type="button"
          onClick={handleBookmarkClick}
          title={isSaved ? "Bỏ lưu bài viết" : "Lưu bài viết"}
          aria-label={isSaved ? "Bỏ lưu bài viết" : "Lưu bài viết"}
          className={`p-1.5 rounded-full shrink-0 transition-colors cursor-pointer ${
            isSaved
              ? "text-red-600 dark:text-red-500 bg-red-50 dark:bg-red-950/40"
              : "text-neutral-500 dark:text-neutral-400 hover:bg-neutral-100 dark:hover:bg-neutral-800 hover:text-neutral-800 dark:hover:text-neutral-200"
          }`}
        >
          <Bookmark className={`w-4 h-4 ${isSaved ? "fill-current" : ""}`} />
        </button>
      </div>
    </div>
  );

  if (isEnglish) {
    return (
      <a
        href={article.url}
        target="_blank"
        rel="noopener noreferrer"
        className="block rounded-xl focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
      >
        {cardInner}
      </a>
    );
  }

  return (
    <div
      role="button"
      tabIndex={0}
      onClick={handleNonEnglishClick}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          onOpenTranslateModal(article);
        }
      }}
      className="block rounded-xl text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
    >
      {cardInner}
    </div>
  );
}
