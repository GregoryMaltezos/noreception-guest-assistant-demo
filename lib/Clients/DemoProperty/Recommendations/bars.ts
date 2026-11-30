import type { RecommendationModule } from "@/lib/Modules/Recommendations/types";

const directionsUrl = (destination: string) =>
  `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(destination)}`;

export const templateBarRecommendations: RecommendationModule = {
  id: "bars",
  title: {
    en: "Best bars",
    el: "Best bars",
  },
  prompt: {
    en: "What kind of bar are you looking for?",
    el: "What kind of bar are you looking for?",
  },
  triggerKeywords: ["bar", "bars", "drink", "drinks", "cocktail", "wine"],
  categories: [
    {
      id: "nearby-drinks",
      keywords: ["near", "nearby", "close", "drink", "cocktail"],
      title: {
        en: "Nearby drinks",
        el: "Nearby drinks",
      },
      items: [
        {
          name: {
            en: "Example Bar",
            el: "Example Bar",
          },
          description: {
            en: "Replace this with a real bar recommendation.",
            el: "Replace this with a real bar recommendation.",
          },
          mapsUrl: directionsUrl("Example Bar Greece"),
        },
      ],
    },
  ],
};
