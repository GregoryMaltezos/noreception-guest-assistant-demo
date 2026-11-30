import { templateBeachRecommendations } from "./beaches";
import { templateRestaurantRecommendations } from "./restaurants";
import { templateBarRecommendations } from "./bars";
import { templateSightseeingRecommendations } from "./sightseeing";

export const templateRecommendationModules = [
  templateBeachRecommendations,
  templateRestaurantRecommendations,
  templateBarRecommendations,
  templateSightseeingRecommendations,
] as const;
