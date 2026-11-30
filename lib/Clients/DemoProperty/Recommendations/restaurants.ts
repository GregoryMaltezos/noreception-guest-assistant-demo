import type { RecommendationModule } from "@/lib/Modules/Recommendations/types";

const directionsUrl = (destination: string) =>
  `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(destination)}`;

export const templateRestaurantRecommendations: RecommendationModule = {
  id: "restaurants",
  title: {
    en: "Where should we eat?",
    el: "Where should we eat?",
  },
  prompt: {
    en: "What kind of place are you looking for?",
    el: "What kind of place are you looking for?",
  },
  triggerKeywords: ["food", "eat", "restaurant", "restaurants", "dinner", "lunch"],
  categories: [
    {
      id: "near-hotel",
      keywords: ["near", "nearby", "close", "walk", "hotel"],
      title: {
        en: "Near the hotel",
        el: "Near the hotel",
      },
      items: [
        {
          name: {
            en: "Example Restaurant",
            el: "Example Restaurant",
          },
          description: {
            en: "Replace this with a real nearby restaurant recommendation.",
            el: "Replace this with a real nearby restaurant recommendation.",
          },
          mapsUrl: directionsUrl("Example Restaurant Greece"),
        },
      ],
    },
  ],
};
