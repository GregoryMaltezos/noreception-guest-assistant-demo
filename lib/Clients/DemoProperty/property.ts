import { templateAssistantTopics } from "./assistant";
import { templateBranding } from "./branding";
import { templateQuickButtons } from "./quickButtons";
import { templateRecommendationModules } from "./Recommendations";
import { templateWeather } from "./weather";

export const portfolioDemoHotel = {
  id: "demo-hotel",
  propertyType: "hotel",
  pageTemplate: "premium",
  name: "Demo Hotel",

  branding: templateBranding,
  weather: templateWeather,
  quickButtons: templateQuickButtons,
  assistantTopics: templateAssistantTopics,
  recommendationModules: templateRecommendationModules,

  mapsUrl: "https://www.google.com/maps/search/?api=1&query=Demo+Hotel",

  wifi: {
    ssid: "DemoNetwork",
    password: "DemoPassword", // pragma: allowlist secret (synthetic demo value)
  },

  checkIn: "15:00",
  checkOut: "11:00",

  host: {
    name: "Demo Reception",
    phone: "+30 000 000 0000",
    whatsapp: "30000000000",
    extension: "0",
  },
} as const;
