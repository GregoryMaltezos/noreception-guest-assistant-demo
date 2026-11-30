import type { Language, LocalizedText, RecommendationCategory } from "./types";

function getText(value: string | LocalizedText | undefined, language: Language) {
  if (!value) return "";
  if (typeof value === "string") return value;

  return value[language] ?? value.en;
}

function getDefaultFooter(language: Language) {
  if (language === "el") {
    return "Μπορείτε να επιβεβαιώσετε περισσότερες λεπτομέρειες με τη ρεσεψιόν.";
  }

  if (language === "tr") {
    return "Daha fazla ayrıntıyı resepsiyondan teyit edebilirsiniz.";
  }

  return "You can confirm more details with reception.";
}

export function formatRecommendationCategory(
  category: RecommendationCategory,
  language: Language
) {
  const itemsText = category.items
    .map((item) => {
      const description = getText(item.description, language);
      const mapsUrl = item.mapsUrl ? `\n${item.mapsUrl}` : "";

      return `- ${getText(item.name, language)}${
        description ? `\n${description}` : ""
      }${mapsUrl}`;
    })
    .join("\n\n");

  const footer = getText(category.footer, language) || getDefaultFooter(language);

  return `${getText(category.title, language)}:\n\n${itemsText}\n\n${footer}`;
}
