export type NewsCategory =
  | "kinh-te"
  | "chinh-tri"
  | "doi-song"
  | "the-gioi"
  | "cong-nghe-ai"
  | "khoa-hoc-vu-tru"
  | "suc-khoe"
  | "giao-duc"
  | "the-thao"
  | "van-hoa-giai-tri"
  | "moi-truong-khi-hau";

export type CategoryFilter = "all" | NewsCategory | "saved";

export type LanguageCode = "en" | "vi" | "fr" | "de" | "es";

export interface NewsSourceConfig {
  id: string;
  name: string;
  shortName: string;
  color: string;
  language: LanguageCode;
  category: NewsCategory;
  rssUrl: string;
}

export interface Article {
  id: string;
  title: string;
  url: string;
  thumbnail: string | null;
  sourceId: string;
  sourceName: string;
  sourceShortName: string;
  sourceColor: string;
  category: NewsCategory;
  language: LanguageCode;
  publishedAt: string; // ISO string
  snippet?: string;
}

export interface NewsApiResponse {
  articles: Article[];
  fetchedAt: string;
  cached: boolean;
  stats: {
    totalSources: number;
    succeededSources: number;
    failedSources: string[];
  };
}

export const CATEGORY_ORDER: NewsCategory[] = [
  "kinh-te",
  "chinh-tri",
  "doi-song",
  "the-gioi",
  "cong-nghe-ai",
  "khoa-hoc-vu-tru",
  "suc-khoe",
  "giao-duc",
  "the-thao",
  "van-hoa-giai-tri",
  "moi-truong-khi-hau",
];

export const CATEGORY_LABELS: Record<NewsCategory, string> = {
  "kinh-te": "Kinh tế",
  "chinh-tri": "Chính trị",
  "doi-song": "Đời sống nhân dân",
  "the-gioi": "Thế giới",
  "cong-nghe-ai": "Công nghệ & AI",
  "khoa-hoc-vu-tru": "Khoa học & Vũ trụ",
  "suc-khoe": "Sức khỏe",
  "giao-duc": "Giáo dục",
  "the-thao": "Thể thao",
  "van-hoa-giai-tri": "Văn hóa & Giải trí",
  "moi-truong-khi-hau": "Môi trường & Khí hậu",
};

export const LANGUAGE_LABELS: Record<LanguageCode, string> = {
  en: "Tiếng Anh",
  vi: "Tiếng Việt",
  fr: "Tiếng Pháp",
  de: "Tiếng Đức",
  es: "Tiếng Tây Ban Nha",
};
