import type {
  Language,
  LocalizedText,
  RecommendationModule,
} from "@/lib/Modules/Recommendations/types";

export type { Language, LocalizedText };

export type QuickButton = {
  key: string;
  icon: string;
  label: LocalizedText;
  answer: LocalizedText;
};

export type AssistantTopic = {
  id: string;
  title: string;
  menuLabel?: LocalizedText;
  icon?: string;
  keywords: readonly string[];
  negativeKeywords?: readonly string[];
  answer: string | LocalizedText;
  actions?: readonly {
    label: LocalizedText;
    value: string;
  }[];
};

export type AssistantMenu = {
  id: string;
  title: LocalizedText;
  prompt: LocalizedText;
  topicIds: readonly string[];
};

export type HostInfo = {
  name: string;
  phone: string;
  urgentPhone?: string;
  phones?: readonly string[];
  whatsapp: string;
  urgentWhatsapp?: string;
  extension?: string;
  receptionHours?: {
    start: string;
    end: string;
    timezone?: string;
  };
};

export type EmergencyLine = {
  label: LocalizedText;
  phone: string;
  mapsUrl?: string;
};

export type EmergencyInfo = {
  country?: "gr";
  lines?: readonly EmergencyLine[];
  localLines?: readonly EmergencyLine[];
};

export type ClientProperty = {
  id: string;
  propertyType: "airbnb" | "hotel";
  pageTemplate: "standard" | "premium";
  name: string;

  wifi: {
    ssid: string;
    password: string;
  };

  checkIn: string;
  checkOut: string;

  host: HostInfo;
  emergency?: EmergencyInfo;
  mapsUrl: string;

  quickButtons: readonly QuickButton[];
  assistantTopics: readonly AssistantTopic[];
  assistantMenus?: readonly AssistantMenu[];

  recommendationModules?: readonly RecommendationModule[];
  recommendations?: unknown;
  weather?: unknown;
  branding?: unknown;
  
};

export type PremiumBranding = {
  name: string;
  subtitle: string;
  tagline: string | LocalizedText;
  logo: string;
  markLogo?: string;
  background: string;

  assistantName?: string;
  introTitle?: LocalizedText;
  introText?: LocalizedText;
  footer?: LocalizedText;
  initialMessage?: LocalizedText;

  logoClassName?: string;
  logoContainerClassName?: string;
  showHeaderText?: boolean;
  darkLogoClassName?: string;
  lightLogoClassName?: string;
  backgroundClassName?: string;
  darkBackgroundClassName?: string;
  lightBackgroundClassName?: string;
  headerBackgroundClassName?: string;
  darkHeaderBackgroundClassName?: string;
  lightHeaderBackgroundClassName?: string;
  defaultTheme?: "light" | "dark";
};

export type PremiumWeather = {
  enabled?: boolean;
  latitude?: number;
  longitude?: number;
  timezone?: string;
  advisories?: readonly import("@/lib/Modules/Weather/types").WeatherAdvisory[];
};

export type PremiumClientProperty = ClientProperty & {
  pageTemplate: "premium";
  branding: PremiumBranding;
  recommendationModules: readonly RecommendationModule[];
  weather?: PremiumWeather;
};

export function isPremiumClientProperty(
  property: ClientProperty
): property is PremiumClientProperty {
  return (
    property.pageTemplate === "premium" &&
    Boolean(property.branding) &&
    Boolean(property.recommendationModules)
  );
}
