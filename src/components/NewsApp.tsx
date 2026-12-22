"use client";

import React, { useState, useEffect, useMemo, useCallback } from "react";
import { AlertCircle, Bookmark, RefreshCw, SearchX } from "lucide-react";
import {
  Article,
  CategoryFilter,
  LanguageCode,
  NewsApiResponse,
} from "@/types/news";
import Header from "./Header";
import Sidebar, { SourceSummary } from "./Sidebar";
import CategoryChips from "./CategoryChips";
import ArticleCard from "./ArticleCard";
import TranslateModal from "./TranslateModal";
import SkeletonGrid from "./SkeletonGrid";
import { formatRelativeTime } from "@/lib/time";

const BOOKMARKS_STORAGE_KEY = "newstube-bookmarks";
const THEME_STORAGE_KEY = "newstube-theme";

export default function NewsApp() {
  const [articles, setArticles] = useState<Article[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [fetchedAt, setFetchedAt] = useState<string | null>(null);
  const [stats, setStats] = useState<NewsApiResponse["stats"] | null>(null);

  // Navigation & Filter state
  const [activeCategory, setActiveCategory] = useState<CategoryFilter>("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedLanguage, setSelectedLanguage] = useState<string>("all");
  const [selectedSource, setSelectedSource] = useState<string>("all");

  // Layout & UI state
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);
  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false);
  const [isDark, setIsDark] = useState(false);
  const [modalArticle, setModalArticle] = useState<Article | null>(null);

  // Bookmarks state (persisted in localStorage)
  const [savedArticles, setSavedArticles] = useState<Article[]>([]);

  // Initialize theme & bookmarks from localStorage
  useEffect(() => {
    try {
      const darkActive = document.documentElement.classList.contains("dark");
      setIsDark(darkActive);

      const rawBookmarks = localStorage.getItem(BOOKMARKS_STORAGE_KEY);
      if (rawBookmarks) {
        const parsed = JSON.parse(rawBookmarks);
        if (Array.isArray(parsed)) {
          setSavedArticles(parsed);
        }
      }
    } catch {
      // Ignore storage errors
    }
  }, []);

  const handleToggleDark = useCallback(() => {
    setIsDark((prev) => {
      const next = !prev;
      document.documentElement.classList.toggle("dark", next);
      try {
        localStorage.setItem(THEME_STORAGE_KEY, next ? "dark" : "light");
      } catch {
        // Ignore
      }
      return next;
    });
  }, []);

  const handleToggleSave = useCallback((article: Article) => {
    setSavedArticles((prev) => {
      const exists = prev.some((item) => item.id === article.id);
      const next = exists
        ? prev.filter((item) => item.id !== article.id)
        : [article, ...prev];
      try {
        localStorage.setItem(BOOKMARKS_STORAGE_KEY, JSON.stringify(next));
      } catch {
        // Ignore
      }
      return next;
    });
  }, []);

  const fetchNews = useCallback(async (forceRefresh = false) => {
    if (forceRefresh) {
      setIsRefreshing(true);
    } else {
      setIsLoading(true);
    }
    setError(null);

    try {
      const url = forceRefresh ? "/api/news?refresh=1" : "/api/news";
      const res = await fetch(url, { cache: "no-store" });
      if (!res.ok) {
        throw new Error(`Lỗi máy chủ (${res.status})`);
      }
      const data: NewsApiResponse = await res.json();
      setArticles(data.articles || []);
      setFetchedAt(data.fetchedAt || null);
      setStats(data.stats || null);
    } catch (err) {
      const message =
        err instanceof Error
          ? err.message
          : "Không thể kết nối tới máy chủ tin tức.";
      setError(message);
    } finally {
      setIsLoading(false);
      setIsRefreshing(false);
    }
  }, []);

  useEffect(() => {
    fetchNews(false);
  }, [fetchNews]);

  const savedIds = useMemo(
    () => new Set(savedArticles.map((a) => a.id)),
    [savedArticles]
  );

  // Derive available languages and sources from loaded articles
  const availableLanguages = useMemo(() => {
    const langs = new Set<LanguageCode>();
    articles.forEach((a) => langs.add(a.language));
    const order: LanguageCode[] = ["vi", "en", "fr", "de", "es"];
    return order.filter((l) => langs.has(l));
  }, [articles]);

  const sourceSummaries = useMemo<SourceSummary[]>(() => {
    const map = new Map<string, SourceSummary>();
    articles.forEach((a) => {
      const existing = map.get(a.sourceName);
      if (existing) {
        existing.count += 1;
      } else {
        map.set(a.sourceName, {
          name: a.sourceName,
          shortName: a.sourceShortName,
          color: a.sourceColor,
          language: a.language,
          count: 1,
        });
      }
    });
    return Array.from(map.values()).sort((a, b) =>
      a.name.localeCompare(b.name)
    );
  }, [articles]);

  const availableSources = useMemo(
    () => sourceSummaries.map((s) => s.name),
    [sourceSummaries]
  );

  // Filter articles
  const filteredArticles = useMemo(() => {
    const baseList = activeCategory === "saved" ? savedArticles : articles;
    const normalizedQuery = searchQuery.trim().toLowerCase();

    return baseList.filter((article) => {
      if (
        activeCategory !== "all" &&
        activeCategory !== "saved" &&
        article.category !== activeCategory
      ) {
        return false;
      }
      if (selectedLanguage !== "all" && article.language !== selectedLanguage) {
        return false;
      }
      if (selectedSource !== "all" && article.sourceName !== selectedSource) {
        return false;
      }
      if (
        normalizedQuery &&
        !article.title.toLowerCase().includes(normalizedQuery) &&
        !article.sourceName.toLowerCase().includes(normalizedQuery)
      ) {
        return false;
      }
      return true;
    });
  }, [
    activeCategory,
    articles,
    savedArticles,
    selectedLanguage,
    selectedSource,
    searchQuery,
  ]);

  const hasActiveFilters =
    selectedLanguage !== "all" ||
    selectedSource !== "all" ||
    searchQuery.trim().length > 0;

  const handleResetFilters = () => {
    setSelectedLanguage("all");
    setSelectedSource("all");
    setSearchQuery("");
  };

  const handleLogoClick = () => {
    setActiveCategory("all");
    handleResetFilters();
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleToggleSidebar = () => {
    if (window.innerWidth < 1024) {
      setIsMobileSidebarOpen((prev) => !prev);
    } else {
      setIsSidebarCollapsed((prev) => !prev);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-white dark:bg-[#0f0f0f]">
      <Header
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        onToggleSidebar={handleToggleSidebar}
        onRefresh={() => fetchNews(true)}
        isRefreshing={isRefreshing}
        isDark={isDark}
        onToggleDark={handleToggleDark}
        onLogoClick={handleLogoClick}
      />

      <div className="flex flex-1 min-w-0">
        <Sidebar
          isCollapsed={isSidebarCollapsed}
          isMobileOpen={isMobileSidebarOpen}
          onCloseMobile={() => setIsMobileSidebarOpen(false)}
          activeCategory={activeCategory}
          onSelectCategory={setActiveCategory}
          savedCount={savedArticles.length}
          sources={sourceSummaries}
          selectedSource={selectedSource}
          onSelectSource={setSelectedSource}
        />

        <main className="flex-1 min-w-0 flex flex-col">
          <CategoryChips
            activeCategory={activeCategory}
            onSelectCategory={setActiveCategory}
            selectedLanguage={selectedLanguage}
            onSelectLanguage={setSelectedLanguage}
            selectedSource={selectedSource}
            onSelectSource={setSelectedSource}
            availableLanguages={availableLanguages}
            availableSources={availableSources}
            hasActiveFilters={hasActiveFilters}
            onResetFilters={handleResetFilters}
          />

          <div className="flex-1 px-4 sm:px-6 py-5">
            {/* Sub-header status bar */}
            <div className="mb-4 flex flex-wrap items-center justify-between gap-2 text-xs text-neutral-500 dark:text-neutral-400">
              <div className="flex items-center gap-2">
                {activeCategory === "saved" ? (
                  <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-neutral-900 dark:text-white">
                    <Bookmark className="w-4 h-4 text-red-600 fill-current" />
                    Bài viết đã lưu ({filteredArticles.length})
                  </span>
                ) : (
                  <span>
                    Hiển thị{" "}
                    <strong className="text-neutral-800 dark:text-neutral-200">
                      {filteredArticles.length}
                    </strong>{" "}
                    bài báo
                    {stats && (
                      <span>
                        {" "}
                        từ {stats.succeededSources}/{stats.totalSources} kênh
                        RSS
                      </span>
                    )}
                  </span>
                )}
              </div>

              {fetchedAt && !isLoading && (
                <span>Cập nhật {formatRelativeTime(fetchedAt)}</span>
              )}
            </div>

            {/* Error State */}
            {error && !isLoading && articles.length === 0 && (
              <div className="my-12 max-w-md mx-auto text-center p-6 rounded-2xl border border-red-200 dark:border-red-900/60 bg-red-50/60 dark:bg-red-950/20">
                <AlertCircle className="w-10 h-10 text-red-500 mx-auto mb-3" />
                <h2 className="text-base font-semibold text-neutral-900 dark:text-white">
                  Không thể tải tin tức
                </h2>
                <p className="mt-1 text-sm text-neutral-600 dark:text-neutral-400">
                  {error}. Vui lòng kiểm tra kết nối mạng và thử lại.
                </p>
                <button
                  type="button"
                  onClick={() => fetchNews(true)}
                  className="mt-4 inline-flex items-center gap-2 px-4 py-2 rounded-full bg-red-600 hover:bg-red-700 text-white text-sm font-medium transition-colors cursor-pointer"
                >
                  <RefreshCw className="w-4 h-4" />
                  Thử lại
                </button>
              </div>
            )}

            {/* Loading Skeleton */}
            {isLoading ? (
              <SkeletonGrid count={12} />
            ) : filteredArticles.length === 0 && !error ? (
              /* Empty State */
              <div className="my-16 max-w-sm mx-auto text-center">
                {activeCategory === "saved" ? (
                  <>
                    <Bookmark className="w-11 h-11 text-neutral-400 mx-auto mb-3" />
                    <h2 className="text-base font-semibold text-neutral-900 dark:text-white">
                      Chưa có bài viết nào được lưu
                    </h2>
                    <p className="mt-1 text-sm text-neutral-500 dark:text-neutral-400">
                      Bấm vào biểu tượng đánh dấu trên mỗi thẻ bài báo để lưu
                      lại đọc sau.
                    </p>
                    <button
                      type="button"
                      onClick={() => setActiveCategory("all")}
                      className="mt-4 px-4 py-2 rounded-full bg-neutral-900 dark:bg-white text-white dark:text-neutral-900 text-sm font-medium cursor-pointer"
                    >
                      Khám phá tin mới
                    </button>
                  </>
                ) : (
                  <>
                    <SearchX className="w-11 h-11 text-neutral-400 mx-auto mb-3" />
                    <h2 className="text-base font-semibold text-neutral-900 dark:text-white">
                      Không tìm thấy bài viết phù hợp
                    </h2>
                    <p className="mt-1 text-sm text-neutral-500 dark:text-neutral-400">
                      Hãy thử đổi từ khóa tìm kiếm hoặc đặt lại bộ lọc ngôn ngữ
                      / nguồn báo.
                    </p>
                    {hasActiveFilters && (
                      <button
                        type="button"
                        onClick={handleResetFilters}
                        className="mt-4 px-4 py-2 rounded-full bg-neutral-900 dark:bg-white text-white dark:text-neutral-900 text-sm font-medium cursor-pointer"
                      >
                        Đặt lại bộ lọc
                      </button>
                    )}
                  </>
                )}
              </div>
            ) : (
              /* YouTube-style Responsive Article Grid */
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-x-4 gap-y-7">
                {filteredArticles.map((article) => (
                  <ArticleCard
                    key={article.id}
                    article={article}
                    isSaved={savedIds.has(article.id)}
                    onToggleSave={handleToggleSave}
                    onOpenTranslateModal={setModalArticle}
                  />
                ))}
              </div>
            )}
          </div>
        </main>
      </div>

      {/* Non-English Translate / Open Original Modal */}
      <TranslateModal
        article={modalArticle}
        onClose={() => setModalArticle(null)}
      />
    </div>
  );
}
