import type { RecommendationModule } from "@/lib/Modules/Recommendations/types";

const directionsUrl = (destination: string) =>
  `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(destination)}`;

export const templateBeachRecommendations: RecommendationModule = {
  id: "beaches",
  title: {
    en: "Best beaches",
    el: "Best beaches",
  },
  prompt: {
    en: "What kind of beach are you looking for?",
    el: "What kind of beach are you looking for?",
  },
  triggerKeywords: ["beach", "beaches", "swim", "swimming", "sea"],
  categories: [
    {
      id: "near-hotel",
      keywords: ["near", "nearby", "close", "easy", "hotel"],
      title: {
        en: "Closest to the hotel",
        el: "Closest to the hotel",
      },
      items: [
        {
          name: {
            en: "Example Beach",
            el: "Example Beach",
          },
          description: {
            en: "Replace this with a real beach recommendation.",
            el: "Replace this with a real beach recommendation.",
          },
          mapsUrl: directionsUrl("Example Beach Greece"),
        },
      ],
    },
  ],
};
