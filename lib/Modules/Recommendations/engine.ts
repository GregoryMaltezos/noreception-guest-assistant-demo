import { formatRecommendationCategory } from "./formatter";
import { keywordMatches } from "@/lib/Modules/Assistant/matching";
import type { Language, RecommendationModule } from "./types";

function normalize(text: string) {
  return text
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .trim();
}

export function getRecommendationAnswer(
  question: string,
  language: Language,
  modules: readonly RecommendationModule[] = []
): string | null {
  const q = normalize(question);

  for (const recommendationModule of modules) {
    for (const category of recommendationModule.categories) {
      if (normalize(category.id) === q) {
        return formatRecommendationCategory(category, language);
      }
    }
  }

  for (const recommendationModule of modules) {
    for (const category of recommendationModule.categories) {
      const match = category.keywords.some((keyword) =>
        keywordMatches(q, keyword)
      );

      if (match) {
        return formatRecommendationCategory(category, language);
      }
    }
  }

  return null;
}
