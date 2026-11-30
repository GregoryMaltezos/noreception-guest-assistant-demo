export type Language = "en" | "el" | "tr";

export type LocalizedText = {
  en: string;
  el: string;
  tr?: string;
};

export type RecommendationItem = {
  name: string | LocalizedText;
  description?: string | LocalizedText;
  mapsUrl?: string;
  tags?: readonly string[];
};

export type RecommendationCategory = {
  id: string;
  keywords: readonly string[];
  title: LocalizedText;
  items: readonly RecommendationItem[];
  footer?: LocalizedText;
};

export type RecommendationModule = {
  id: string;
  title: LocalizedText;
  prompt?: LocalizedText;
  triggerKeywords: readonly string[];
  categories: readonly RecommendationCategory[];
};
