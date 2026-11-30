import type { RecommendationModule } from "@/lib/Modules/Recommendations/types";

const directionsUrl = (destination: string) =>
  `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(destination)}`;

export const templateSightseeingRecommendations: RecommendationModule = {
  id: "sightseeing",
  title: {
    en: "What should we visit?",
    el: "What should we visit?",
  },
  prompt: {
    en: "What would you like to explore?",
    el: "What would you like to explore?",
  },
  triggerKeywords: ["visit", "see", "sightseeing", "museum", "attraction", "explore"],
  categories: [
    {
      id: "places-to-visit",
      keywords: ["visit", "see", "places", "attractions"],
      title: {
        en: "Places to visit",
        el: "Places to visit",
      },
      items: [
        {
          name: {
            en: "Example Sightseeing Spot",
            el: "Example Sightseeing Spot",
          },
          description: {
            en: "Replace this with a real place to visit.",
            el: "Replace this with a real place to visit.",
          },
          mapsUrl: directionsUrl("Example Sightseeing Spot Greece"),
        },
      ],
    },
  ],
};
