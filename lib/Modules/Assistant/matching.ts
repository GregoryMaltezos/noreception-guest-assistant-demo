import type { AssistantTopic, Language, LocalizedText } from "@/lib/Clients/types";
import type {
  RecommendationCategory,
  RecommendationModule,
} from "@/lib/Modules/Recommendations/types";

const SUPPORTED_LANGUAGES: readonly Language[] = ["en", "el", "tr"];

export function isSupportedLanguage(value: string | null): value is Language {
  return Boolean(value && SUPPORTED_LANGUAGES.includes(value as Language));
}

export function getPreferredBrowserLanguage(fallback: Language = "en"): Language {
  if (typeof navigator === "undefined") return fallback;

  const browserLanguages = [
    ...(navigator.languages ?? []),
    navigator.language,
  ].filter(Boolean);

  for (const browserLanguage of browserLanguages) {
    const languageCode = browserLanguage.toLowerCase().split("-")[0];

    if (isSupportedLanguage(languageCode)) {
      return languageCode;
    }
  }

  return fallback;
}

export function detectMessageLanguage(message: string, fallback: Language): Language {
  const normalizedMessage = normalizeAssistantText(message);

  if (
    /[çğıİöşüÇĞÖŞÜ]/.test(message) ||
    /\b(merhaba|selam|kahvalti|resepsiyon|otel|oda|plaj|deniz|taksi|nerede|nereyi|nasil|yardim|cikis|giris|valiz|bagaj|sicak|su|klima|araba|kiralama|oner|oneri|oneriler|ziyaret|edelim|kesfet|doga|yuruyus|selale|muze|tarih|koy|deneyim|ada|bar|restoran|yemek|balik|kahve|tatli|dondurma)\b/.test(
      normalizedMessage
    )
  ) {
    return "tr";
  }

  if (/[\u0370-\u03ff]/.test(message)) return "el";

  if (
    /[çğıİöşüÇĞÖŞÜ]/.test(message) ||
    /\b(merhaba|selam|kahvalti|kahvaltı|resepsiyon|otel|oda|plaj|deniz|taksi|nerede|nereyi|nasil|nasıl|yardim|yardım|cikis|çıkış|giris|giriş|valiz|bagaj|sicak|sıcak|su|klima|araba|kiralama|oner|öner|oneri|öneri|oneriler|öneriler|ziyaret|edelim|kesfet|keşfet|doga|doğa|yuruyus|yürüyüş|selale|şelale|muze|müze|tarih|koy|köy|deneyim|ada|bar|restoran|yemek|balik|balık|kahve|tatli|tatlı|dondurma)\b/.test(
      normalizedMessage
    )
  ) {
    return "tr";
  }

  if (/[A-Za-z]/.test(message)) return "en";

  return fallback;
}

export function normalizeAssistantText(text: string) {
  return text
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/ı/g, "i")
    .replace(/đ/g, "d")
    .trim();
}

export function getLocalizedText(
  value: string | LocalizedText,
  language: Language
) {
  return typeof value === "string" ? value : value[language] ?? value.en;
}

export function keywordMatches(query: string, keyword: string) {
  const normalizedKeyword = normalizeAssistantText(keyword);

  if (!normalizedKeyword) return false;
  if (query === normalizedKeyword) return true;

  if (/^[a-z0-9]+$/.test(normalizedKeyword) && normalizedKeyword.length <= 3) {
    return query.split(/[^a-z0-9]+/).includes(normalizedKeyword);
  }

  return query.includes(normalizedKeyword);
}

export function findRecommendationModule(
  message: string,
  language: Language,
  modules: readonly RecommendationModule[]
) {
  const q = normalizeAssistantText(message);

  return modules.find((module) => {
    return (
      normalizeAssistantText(module.id) === q ||
      normalizeAssistantText(getLocalizedText(module.title, language)) === q ||
      module.triggerKeywords.some((keyword) => keywordMatches(q, keyword))
    );
  });
}

export function findExactRecommendationModule(
  message: string,
  language: Language,
  modules: readonly RecommendationModule[]
) {
  const q = normalizeAssistantText(message);

  return modules.find((module) => {
    return (
      normalizeAssistantText(module.id) === q ||
      normalizeAssistantText(getLocalizedText(module.title, language)) === q
    );
  });
}

export function findRecommendationCategory(
  message: string,
  language: Language,
  modules: readonly RecommendationModule[],
  activeModuleId?: string | null
): RecommendationCategory | undefined {
  const q = normalizeAssistantText(message);

  const activeModule = activeModuleId
    ? modules.find((module) => module.id === activeModuleId)
    : null;

  const categories = activeModule
    ? activeModule.categories
    : modules.flatMap((module) => module.categories);

  const exactMatch = categories.find((category) => {
    return (
      normalizeAssistantText(category.id) === q ||
      normalizeAssistantText(getLocalizedText(category.title, language)) === q
    );
  });

  if (exactMatch) return exactMatch;

  return categories.find((category) => {
    return category.keywords.some((keyword) => keywordMatches(q, keyword));
  });
}

export function findBestRecommendationCategory(
  message: string,
  language: Language,
  modules: readonly RecommendationModule[],
  preferredModuleId?: string | null
): RecommendationCategory | undefined {
  const q = normalizeAssistantText(message);
  let bestMatch:
    | {
        category: RecommendationCategory;
        score: number;
      }
    | undefined;

  for (const recommendationModule of modules) {
    const moduleMatches =
      normalizeAssistantText(recommendationModule.id) === q ||
      normalizeAssistantText(getLocalizedText(recommendationModule.title, language)) === q ||
      recommendationModule.triggerKeywords.some((keyword) => keywordMatches(q, keyword));

    for (const category of recommendationModule.categories) {
      if (
        normalizeAssistantText(category.id) === q ||
        normalizeAssistantText(getLocalizedText(category.title, language)) === q
      ) {
        return category;
      }

      let score = recommendationModule.id === preferredModuleId ? 1 : 0;

      if (moduleMatches) score += 3;

      for (const keyword of category.keywords) {
        const normalizedKeyword = normalizeAssistantText(keyword);

        if (q === normalizedKeyword) score += 20;
        else if (keywordMatches(q, keyword)) {
          score += normalizedKeyword.length > 6 ? 10 : 4;
        }
      }

      if (score > 1 && (!bestMatch || score > bestMatch.score)) {
        bestMatch = { category, score };
      }
    }
  }

  return bestMatch?.category;
}

export function findAssistantTopic({
  question,
  language,
  topics,
}: {
  question: string;
  language: Language;
  topics: readonly AssistantTopic[];
}) {
  const q = normalizeAssistantText(question);
  let bestMatch: { topic: AssistantTopic; score: number } | undefined;

  for (const topic of topics) {
    const hasNegativeMatch = topic.negativeKeywords?.some((keyword) =>
      keywordMatches(q, keyword)
    );

    if (hasNegativeMatch) continue;

    let score = 0;

    if (q === normalizeAssistantText(topic.id)) score += 20;
    if (q === normalizeAssistantText(topic.title)) score += 15;
    if (topic.menuLabel) {
      if (q === normalizeAssistantText(getLocalizedText(topic.menuLabel, language))) {
        score += 15;
      }
    }

    for (const keyword of topic.keywords) {
      const normalizedKeyword = normalizeAssistantText(keyword);

      if (q === normalizedKeyword) score += 10;
      else if (keywordMatches(q, keyword)) {
        score += normalizedKeyword.length > 6 ? 5 : 2;
      }
    }

    if (!bestMatch || score > bestMatch.score) {
      bestMatch = {
        topic,
        score,
      };
    }
  }

  if (!bestMatch || bestMatch.score === 0) return null;

  return bestMatch.topic;
}

export function findBestAssistantTopicAnswer({
  question,
  language,
  topics,
}: {
  question: string;
  language: Language;
  topics: readonly AssistantTopic[];
}) {
  const topic = findAssistantTopic({ question, language, topics });

  if (!topic) return null;

  return getLocalizedText(topic.answer, language);
}

export function hasLocationOnlyIntent({
  message,
  hasRecommendationContext,
  hasModuleIntent,
}: {
  message: string;
  hasRecommendationContext: boolean;
  hasModuleIntent: boolean;
}) {
  const q = normalizeAssistantText(message);

  return (
    !hasRecommendationContext &&
    !hasModuleIntent &&
    (q.includes("near") ||
      q.includes("nearby") ||
      q.includes("close") ||
      q.includes("walk") ||
      q.includes("κοντα") ||
      q.includes("κοντά"))
  );
}
