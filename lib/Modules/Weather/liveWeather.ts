export type LiveWeather = {
  temperature: number;
  windSpeed: number;
  windDirectionDegrees: number;
};

export async function fetchLiveWeather({
  latitude,
  longitude,
  timezone = "auto",
}: {
  latitude: number;
  longitude: number;
  timezone?: string;
}): Promise<LiveWeather | null> {
  try {
    const response = await fetch(
      `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current=temperature_2m,wind_speed_10m,wind_direction_10m&timezone=${encodeURIComponent(
        timezone
      )}`
    );

    if (!response.ok) return null;

    const data = await response.json();

    return {
      temperature: Math.round(data.current.temperature_2m),
      windSpeed: Math.round(data.current.wind_speed_10m),
      windDirectionDegrees: data.current.wind_direction_10m,
    };
  } catch {
    return null;
  }
}