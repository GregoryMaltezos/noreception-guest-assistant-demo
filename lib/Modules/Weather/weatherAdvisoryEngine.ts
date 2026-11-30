import type {
  Language,
  WeatherAdvisory,
  WeatherConditions,
  WeatherRule,
  WindDirectionKey,
} from "./types";

export function getWindDirectionKey(degrees: number): WindDirectionKey {
  if (degrees >= 315 || degrees <= 45) return "north";
  if (degrees > 45 && degrees < 135) return "east";
  if (degrees >= 135 && degrees <= 225) return "south";
  return "west";
}

function matchesWeatherRule(
  conditions: WeatherConditions,
  rule: WeatherRule
) {
  const windDirectionKey = getWindDirectionKey(
    conditions.windDirectionDegrees
  );

  if (
    rule.minWindSpeed !== undefined &&
    conditions.windSpeed < rule.minWindSpeed
  ) {
    return false;
  }

  if (
    rule.maxWindSpeed !== undefined &&
    conditions.windSpeed > rule.maxWindSpeed
  ) {
    return false;
  }

  if (
    rule.windDirectionKeys &&
    !rule.windDirectionKeys.includes(windDirectionKey)
  ) {
    return false;
  }

  if (
    rule.minTemperature !== undefined &&
    conditions.temperature < rule.minTemperature
  ) {
    return false;
  }

  if (
    rule.maxTemperature !== undefined &&
    conditions.temperature > rule.maxTemperature
  ) {
    return false;
  }

  return true;
}

export function getWeatherAdvisories(
  conditions: WeatherConditions,
  language: Language,
  advisories: readonly WeatherAdvisory[] = []
): string[] {
  return advisories
    .map((advisory) => {
      if ("getMessage" in advisory) {
        return advisory.getMessage(conditions, language);
      }

      if (!matchesWeatherRule(conditions, advisory.when)) {
        return null;
      }

      return advisory.message[language];
    })
    .filter((message): message is string => Boolean(message));
}