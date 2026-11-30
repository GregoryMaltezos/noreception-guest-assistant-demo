import type { Language } from "@/lib/Clients/types";

type WeatherDisplay = {
  temperature: number;
  windSpeed: number;
  windDirectionDegrees: number;
  weatherAdvisories: string[];
  isWindy: boolean;
};

const labels = {
  en: {
    title: "Weather note today",
    wind: "Wind",
  },
  el: {
    title: "Σημερινή ενημέρωση καιρού",
    wind: "Άνεμος",
  },
  tr: {
    title: "Bugünkü hava notu",
    wind: "Rüzgar",
  },
} as const;

export default function WeatherNote({
  weather,
  language,
  isDark,
  mutedText,
}: {
  weather: WeatherDisplay | null;
  language: Language;
  isDark: boolean;
  mutedText: string;
}) {
  if (!weather || weather.weatherAdvisories.length === 0) return null;

  const text = labels[language] ?? labels.en;

  return (
    <section
      className={`rounded-3xl border-l-4 p-4 shadow-lg ${
        isDark
          ? "border-amber-300 bg-[#3a3040] text-amber-50 ring-1 ring-amber-300/20 shadow-amber-950/20"
          : "border-amber-400 bg-amber-50"
      }`}
    >
      <div className="flex items-start gap-3">
        <div
          className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-2xl text-lg ${
            isDark ? "bg-amber-300/16" : "bg-amber-100"
          }`}
        >
          ☀️
        </div>

        <div className="min-w-0">
          <h3 className="text-lg font-bold">{text.title}</h3>

          <p className={`mt-1 text-sm ${isDark ? "text-amber-100/80" : mutedText}`}>
            {text.wind} {weather.windSpeed} km/h
          </p>

          <div className="mt-3 space-y-2 text-sm leading-6">
            {weather.weatherAdvisories.map((advisory, index) => (
              <p key={index}>{advisory}</p>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
