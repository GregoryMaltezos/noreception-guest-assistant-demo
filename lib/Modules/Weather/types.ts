import type {
  Language,
  LocalizedText,
} from "@/lib/Modules/Recommendations/types";

export type { Language };

export type WindDirectionKey = "north" | "east" | "south" | "west";

export type WeatherConditions = {
  temperature: number;
  windSpeed: number;
  windDirectionDegrees: number;
};

export type WeatherRule = {
  minWindSpeed?: number;
  maxWindSpeed?: number;
  windDirectionKeys?: readonly WindDirectionKey[];
  minTemperature?: number;
  maxTemperature?: number;
};

export type WeatherAdvisory =
  | {
      id: string;
      title?: LocalizedText;
      when: WeatherRule;
      message: LocalizedText;
    }
  | {
      id: string;
      title?: LocalizedText;
      getMessage: (
        conditions: WeatherConditions,
        language: Language
      ) => string | null;
    };