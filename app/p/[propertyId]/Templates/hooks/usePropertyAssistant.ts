"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import type { ClientProperty, Language } from "@/lib/Clients/types";
import type {
  AssistantMessage,
  ChatChip,
  RecommendationContext,
} from "@/lib/Modules/Assistant/types";
import {
  detectMessageLanguage,
  findAssistantTopic,
  findBestRecommendationCategory,
  findBestAssistantTopicAnswer,
  findExactRecommendationModule,
  findRecommendationCategory,
  findRecommendationModule,
  getLocalizedText,
  hasLocationOnlyIntent,
  normalizeAssistantText,
} from "@/lib/Modules/Assistant/matching";
import { getRecommendationAnswer } from "@/lib/Modules/Recommendations/engine";
import { formatRecommendationCategory } from "@/lib/Modules/Recommendations/formatter";
import type {
  LocalizedText,
  RecommendationItem,
  RecommendationModule,
} from "@/lib/Modules/Recommendations/types";
import type { WeatherAdvisory } from "@/lib/Modules/Weather/types";
import { getWeatherAdvisories } from "@/lib/Modules/Weather/weatherAdvisoryEngine";
import { fetchLiveWeather } from "@/lib/Modules/Weather/liveWeather";

type AssistantLabels = {
  unknown: string;
  recommendationPrompt: string;
  recommendationLabel: string;
  backConfirmation: string;
  locationClarification: string;
  taxiLabel: string;
  weatherUnavailable: string;
};

type WeatherConfig = {
  enabled?: boolean;
  latitude?: number;
  longitude?: number;
  timezone?: string;
  advisories?: readonly WeatherAdvisory[];
};

type LegacyRecommendations = {
  food?: readonly RecommendationItem[];
  drinks?: readonly RecommendationItem[];
  sightseeing?: readonly RecommendationItem[];
};

export type AssistantWeatherState = {
  temperature: number;
  windSpeed: number;
  windDirectionDegrees: number;
  weatherAdvisories: string[];
  isWindy: boolean;
} | null;

function isLegacyRecommendations(value: unknown): value is LegacyRecommendations {
  if (!value || typeof value !== "object") return false;

  const recommendations = value as LegacyRecommendations;

  return Boolean(
    recommendations.food || recommendations.drinks || recommendations.sightseeing
  );
}

function getWeatherConfig(value: unknown): WeatherConfig | null {
  if (!value || typeof value !== "object") return null;

  return value as WeatherConfig;
}

function legacyModule({
  id,
  title,
  prompt,
  triggerKeywords,
  categoryTitle,
  categoryKeywords,
  items,
}: {
  id: string;
  title: LocalizedText;
  prompt: LocalizedText;
  triggerKeywords: readonly string[];
  categoryTitle: LocalizedText;
  categoryKeywords: readonly string[];
  items?: readonly RecommendationItem[];
}): RecommendationModule | null {
  if (!items || items.length === 0) return null;

  return {
    id,
    title,
    prompt,
    triggerKeywords,
    categories: [
      {
        id: `${id}-all`,
        keywords: categoryKeywords,
        title: categoryTitle,
        items,
      },
    ],
  };
}

function getPropertyRecommendationModules(
  property: ClientProperty
): readonly RecommendationModule[] {
  if (property.recommendationModules?.length) {
    return property.recommendationModules;
  }

  if (!isLegacyRecommendations(property.recommendations)) {
    return [];
  }

  return [
    legacyModule({
      id: "restaurants",
      title: { en: "Where should we eat?", el: "\u03a0\u03bf\u03cd \u03bd\u03b1 \u03c6\u03ac\u03bc\u03b5;" },
      prompt: {
        en: "What kind of place are you looking for?",
        el: "\u03a4\u03b9 \u03b5\u03af\u03b4\u03bf\u03c5\u03c2 \u03bc\u03ad\u03c1\u03bf\u03c2 \u03c8\u03ac\u03c7\u03bd\u03b5\u03c4\u03b5;",
      },
      triggerKeywords: ["food", "eat", "restaurant", "restaurants", "\u03c6\u03b1\u03b3\u03b7\u03c4\u03bf"],
      categoryTitle: { en: "Food recommendations", el: "\u03a0\u03c1\u03bf\u03c4\u03ac\u03c3\u03b5\u03b9\u03c2 \u03b3\u03b9\u03b1 \u03c6\u03b1\u03b3\u03b7\u03c4\u03cc" },
      categoryKeywords: ["food", "eat", "restaurant", "nearby", "\u03c6\u03b1\u03b3\u03b7\u03c4\u03bf"],
      items: property.recommendations.food,
    }),
    legacyModule({
      id: "bars",
      title: { en: "Best bars", el: "\u039a\u03b1\u03bb\u03cd\u03c4\u03b5\u03c1\u03b1 \u03bc\u03c0\u03b1\u03c1" },
      prompt: {
        en: "What kind of bar are you looking for?",
        el: "\u03a4\u03b9 \u03b5\u03af\u03b4\u03bf\u03c5\u03c2 \u03bc\u03c0\u03b1\u03c1 \u03c8\u03ac\u03c7\u03bd\u03b5\u03c4\u03b5;",
      },
      triggerKeywords: ["bar", "bars", "drink", "drinks", "cocktail", "wine"],
      categoryTitle: { en: "Drinks / bars", el: "\u03a0\u03bf\u03c4\u03cc / \u03bc\u03c0\u03b1\u03c1" },
      categoryKeywords: ["drink", "bar", "cocktail", "wine", "nearby"],
      items: property.recommendations.drinks,
    }),
    legacyModule({
      id: "sightseeing",
      title: { en: "What should we visit?", el: "\u03a4\u03b9 \u03bd\u03b1 \u03b5\u03c0\u03b9\u03c3\u03ba\u03b5\u03c6\u03b8\u03bf\u03cd\u03bc\u03b5;" },
      prompt: {
        en: "What would you like to explore?",
        el: "\u03a4\u03b9 \u03b8\u03b1 \u03b8\u03ad\u03bb\u03b1\u03c4\u03b5 \u03bd\u03b1 \u03b5\u03be\u03b5\u03c1\u03b5\u03c5\u03bd\u03ae\u03c3\u03b5\u03c4\u03b5;",
      },
      triggerKeywords: ["visit", "see", "sightseeing", "museum", "attraction"],
      categoryTitle: { en: "Places to visit", el: "\u039c\u03ad\u03c1\u03b7 \u03b3\u03b9\u03b1 \u03b5\u03c0\u03af\u03c3\u03ba\u03b5\u03c8\u03b7" },
      categoryKeywords: ["visit", "see", "museum", "sightseeing", "nearby"],
      items: property.recommendations.sightseeing,
    }),
  ].filter(Boolean) as RecommendationModule[];
}

function getWindDirectionText(degrees: number, language: Language) {
  if (degrees >= 135 && degrees <= 225) {
    if (language === "el") return "\u03bd\u03cc\u03c4\u03b9\u03bf\u03c2";
    if (language === "tr") return "güney";
    return "south";
  }

  if (degrees >= 315 || degrees <= 45) {
    if (language === "el") return "\u03b2\u03cc\u03c1\u03b5\u03b9\u03bf\u03c2";
    if (language === "tr") return "kuzey";
    return "north";
  }

  if (degrees > 45 && degrees < 135) {
    if (language === "el") return "\u03b1\u03bd\u03b1\u03c4\u03bf\u03bb\u03b9\u03ba\u03cc\u03c2";
    if (language === "tr") return "doğu";
    return "east";
  }

  if (language === "el") return "\u03b4\u03c5\u03c4\u03b9\u03ba\u03cc\u03c2";
  if (language === "tr") return "batı";
  return "west";
}

function isWeatherQuestion(question: string) {
  const q = normalizeAssistantText(question);

  return (
    q.includes("weather") ||
    q.includes("temperature") ||
    q.includes("forecast") ||
    q.includes("wind") ||
    q.includes("\u03ba\u03b1\u03b9\u03c1\u03bf\u03c2") ||
    q.includes("\u03ba\u03b1\u03b9\u03c1\u03bf") ||
    q.includes("\u03b8\u03b5\u03c1\u03bc\u03bf\u03ba\u03c1\u03b1\u03c3\u03b9\u03b1") ||
    q.includes("\u03b1\u03b5\u03c1\u03b1\u03c2")
  );
}

function getAssistantMenuValue(menuId: string) {
  return `assistant-menu:${menuId}`;
}

function getAssistantTopicValue(topicId: string) {
  return `assistant-topic:${topicId}`;
}

function getAssistantMenuId(value: string) {
  return value.startsWith("assistant-menu:")
    ? value.replace("assistant-menu:", "")
    : null;
}

function getAssistantTopicId(value: string) {
  return value.startsWith("assistant-topic:")
    ? value.replace("assistant-topic:", "")
    : null;
}

const RECOMMENDATION_MENU_VALUE = "recommendation-menu";

function isRecommendationMenu(value: string) {
  return value === RECOMMENDATION_MENU_VALUE;
}

export function usePropertyAssistant({
  property,
  language,
  initialMessage,
  labels,
  onAssistantResponse,
}: {
  property: ClientProperty;
  language: Language;
  initialMessage: string;
  labels: AssistantLabels;
  onAssistantResponse?: () => void;
}) {
  const recommendationModules = useMemo(
    () => getPropertyRecommendationModules(property),
    [property]
  );

  const mainChips: ChatChip[] = useMemo(
    () => [
      ...(property.assistantMenus ?? []).map((menu) => ({
        label: getLocalizedText(menu.title, language),
        value: getAssistantMenuValue(menu.id),
      })),
      ...(recommendationModules.length > 0
        ? [
            {
              label: labels.recommendationLabel,
              value: RECOMMENDATION_MENU_VALUE,
            },
          ]
        : []),
    ],
    [property.assistantMenus, recommendationModules, language, labels.recommendationLabel]
  );

  const [recommendationContext, setRecommendationContext] =
    useState<RecommendationContext>(null);
  const [chatInput, setChatInput] = useState("");
  const [messages, setMessages] = useState<AssistantMessage[]>([
    { role: "assistant", text: initialMessage, actions: mainChips },
  ]);
  const [weather, setWeather] = useState<AssistantWeatherState>(null);

  const loadWeatherWidget = useCallback(async () => {
    const weatherConfig = getWeatherConfig(property.weather);

    if (!weatherConfig?.enabled) return;
    if (!weatherConfig.latitude || !weatherConfig.longitude) return;

    const liveWeather = await fetchLiveWeather({
      latitude: weatherConfig.latitude,
      longitude: weatherConfig.longitude,
      timezone: weatherConfig.timezone ?? "auto",
    });

    if (!liveWeather) {
      setWeather(null);
      return;
    }

    setWeather({
      ...liveWeather,
      weatherAdvisories: getWeatherAdvisories(
        liveWeather,
        language,
        weatherConfig.advisories ?? []
      ),
      isWindy: liveWeather.windSpeed >= 25,
    });
  }, [language, property.weather]);

  useEffect(() => {
    let cancelled = false;

    queueMicrotask(() => {
      if (cancelled) return;

      setRecommendationContext(null);
      setChatInput("");
      setMessages([{ role: "assistant", text: initialMessage, actions: mainChips }]);
    });

    return () => {
      cancelled = true;
    };
  }, [property.id, language, initialMessage, mainChips]);

  useEffect(() => {
    let cancelled = false;

    queueMicrotask(() => {
      if (!cancelled) loadWeatherWidget();
    });

    return () => {
      cancelled = true;
    };
  }, [loadWeatherWidget]);

  async function getWeatherAnswer(answerLanguage: Language = language): Promise<string> {
    if (!weather) return labels.weatherUnavailable;

    const windText = getWindDirectionText(
      weather.windDirectionDegrees,
      answerLanguage
    );

    if (answerLanguage === "el") {
      return `\u039f \u03ba\u03b1\u03b9\u03c1\u03cc\u03c2 \u03c4\u03ce\u03c1\u03b1:

\u0398\u03b5\u03c1\u03bc\u03bf\u03ba\u03c1\u03b1\u03c3\u03af\u03b1: ${weather.temperature}\u00b0C
\u0386\u03bd\u03b5\u03bc\u03bf\u03c2: ${weather.windSpeed} km/h, ${windText}

${
  weather.weatherAdvisories.length > 0
    ? weather.weatherAdvisories.join("\n\n")
    : weather.isWindy
      ? "\u0388\u03c7\u03b5\u03b9 \u03b1\u03c1\u03ba\u03b5\u03c4\u03cc \u03b1\u03ad\u03c1\u03b1. \u0393\u03b9\u03b1 \u03c0\u03b1\u03c1\u03b1\u03bb\u03af\u03b1, \u03ba\u03b1\u03bb\u03cc \u03b5\u03af\u03bd\u03b1\u03b9 \u03bd\u03b1 \u03c1\u03c9\u03c4\u03ae\u03c3\u03b5\u03c4\u03b5 \u03c0\u03bf\u03b9\u03b1 \u03c3\u03b7\u03bc\u03b5\u03af\u03b1 \u03b5\u03af\u03bd\u03b1\u03b9 \u03c0\u03b9\u03bf \u03ae\u03c1\u03b5\u03bc\u03b1 \u03c3\u03ae\u03bc\u03b5\u03c1\u03b1."
      : "\u039f \u03ac\u03bd\u03b5\u03bc\u03bf\u03c2 \u03b4\u03b5\u03bd \u03c6\u03b1\u03af\u03bd\u03b5\u03c4\u03b1\u03b9 \u03b9\u03b4\u03b9\u03b1\u03af\u03c4\u03b5\u03c1\u03b1 \u03b4\u03c5\u03bd\u03b1\u03c4\u03cc\u03c2 \u03b1\u03c5\u03c4\u03ae \u03c4\u03b7 \u03c3\u03c4\u03b9\u03b3\u03bc\u03ae."
}`;
    }

    if (answerLanguage === "tr") {
      return `Güncel hava durumu:

Sıcaklık: ${weather.temperature}°C
Rüzgar: ${weather.windSpeed} km/h, ${windText}

${
  weather.weatherAdvisories.length > 0
    ? weather.weatherAdvisories.join("\n\n")
    : weather.isWindy
      ? "Bugün biraz rüzgarlı. Plaj planı için daha sakin seçenekleri resepsiyona sorabilirsiniz."
      : "Rüzgar şu anda çok güçlü görünmüyor."
}`;
    }

    return `Current weather:

Temperature: ${weather.temperature}\u00b0C
Wind: ${weather.windSpeed} km/h, ${windText}

${
  weather.weatherAdvisories.length > 0
    ? weather.weatherAdvisories.join("\n\n")
    : weather.isWindy
      ? "It is fairly windy. For beach plans, it is best to ask which options are calmer today."
      : "The wind does not look very strong right now."
}`;
  }

  function getModuleQuestion(moduleId: string, answerLanguage: Language = language): string {
    const recommendationModule = recommendationModules.find(
      (item) => item.id === moduleId
    );

    if (!recommendationModule) return labels.recommendationPrompt;

    return (
      (recommendationModule.prompt
        ? getLocalizedText(recommendationModule.prompt, answerLanguage)
        : undefined) ??
      (answerLanguage === "el"
        ? `\u03a4\u03b9 \u03b5\u03af\u03b4\u03bf\u03c5\u03c2 ${recommendationModule.title.el.toLowerCase()} \u03c8\u03ac\u03c7\u03bd\u03b5\u03c4\u03b5;`
        : answerLanguage === "tr"
          ? `Ne tür bir ${getLocalizedText(recommendationModule.title, answerLanguage).toLowerCase()} arıyorsunuz?`
        : `What kind of ${recommendationModule.title.en.toLowerCase()} are you looking for?`)
    );
  }

  function getAssistantMenuQuestion(menuId: string, answerLanguage: Language = language) {
    const menu = property.assistantMenus?.find((item) => item.id === menuId);

    return menu ? getLocalizedText(menu.prompt, answerLanguage) : labels.recommendationPrompt;
  }

  function getAssistantMenuActions(menuId: string, answerLanguage: Language = language) {
    const menu = property.assistantMenus?.find((item) => item.id === menuId);

    if (!menu) return undefined;

    return menu.topicIds
      .map((topicId) => {
        const topic = property.assistantTopics.find((item) => item.id === topicId);

        if (!topic) return null;

        return {
          label: topic.menuLabel ? getLocalizedText(topic.menuLabel, answerLanguage) : topic.title,
          value: getAssistantTopicValue(topic.id),
        };
      })
      .filter(Boolean) as { label: string; value: string }[];
  }

  function getAssistantTopicActions(topic: {
    actions?: readonly {
      label: LocalizedText;
      value: string;
    }[];
  }, answerLanguage: Language = language) {
    return topic.actions?.map((action) => ({
      label: getLocalizedText(action.label, answerLanguage),
      value: action.value,
    }));
  }

  function getRecommendationMenuQuestion(answerLanguage: Language = language) {
    if (answerLanguage === "el") {
      return "\u03a4\u03b9 \u03b8\u03ad\u03bb\u03b5\u03c4\u03b5 \u03bd\u03b1 \u03c3\u03b1\u03c2 \u03c0\u03c1\u03bf\u03c4\u03b5\u03af\u03bd\u03bf\u03c5\u03bc\u03b5;";
    }

    if (answerLanguage === "tr") {
      return "Size ne konuda öneri sunalım?";
    }

    return "What would you like help choosing?";
  }

  function getRecommendationMenuActions(answerLanguage: Language = language) {
    return recommendationModules.map((module) => ({
      label: getLocalizedText(module.title, answerLanguage),
      value: module.id,
    }));
  }

  async function getAnswer(
    question: string,
    answerLanguage: Language = language
  ): Promise<string> {
    if (isWeatherQuestion(question)) {
      return await getWeatherAnswer(answerLanguage);
    }

    const recommendation = getRecommendationAnswer(
      question,
      answerLanguage,
      recommendationModules
    );

    if (recommendation) return recommendation;

    const assistantTopic = findAssistantTopic({
      question,
      language: answerLanguage,
      topics: property.assistantTopics,
    });

    if (assistantTopic) return getLocalizedText(assistantTopic.answer, answerLanguage);

    return (
      findBestAssistantTopicAnswer({
        question,
        language: answerLanguage,
        topics: property.assistantTopics,
      }) ?? labels.unknown
    );
  }

  async function handleSend(customMessage?: string, displayMessage?: string) {
    const userMessage = customMessage ?? chatInput.trim();
    const shownMessage = displayMessage ?? userMessage;

    if (!userMessage) return;

    const normalizedUserMessage = normalizeAssistantText(userMessage);
    const responseLanguage = customMessage
      ? language
      : detectMessageLanguage(shownMessage, language);

    if (
      normalizedUserMessage === "back" ||
      normalizedUserMessage === "geri" ||
      normalizedUserMessage === "\u03c0\u03b9\u03c3\u03c9" ||
      normalizedUserMessage === "\u03c0\u03af\u03c3\u03c9"
    ) {
      setMessages((prev) => [
        ...prev,
        { role: "user", text: shownMessage },
        {
          role: "assistant",
          text: labels.backConfirmation,
          actions: mainChips,
        },
      ]);

      setRecommendationContext(null);
      setChatInput("");
      onAssistantResponse?.();
      return;
    }

    if (isWeatherQuestion(userMessage)) {
      const answer = await getWeatherAnswer(responseLanguage);

      setMessages((prev) => [
        ...prev,
        { role: "user", text: shownMessage },
        { role: "assistant", text: "__typing__" },
      ]);

      setChatInput("");

      await new Promise((resolve) => setTimeout(resolve, 600));

      setMessages((prev) => {
        const updated = [...prev];

        updated[updated.length - 1] = {
          role: "assistant",
          text: answer,
        };

        return updated;
      });

      onAssistantResponse?.();
      return;
    }

    const selectedAssistantMenuId = getAssistantMenuId(userMessage);

    if (selectedAssistantMenuId) {
      setRecommendationContext(getAssistantMenuValue(selectedAssistantMenuId));

      setMessages((prev) => [
        ...prev,
        { role: "user", text: shownMessage },
        {
          role: "assistant",
          text: getAssistantMenuQuestion(selectedAssistantMenuId, responseLanguage),
          actions: getAssistantMenuActions(selectedAssistantMenuId, responseLanguage),
        },
      ]);

      setChatInput("");
      onAssistantResponse?.();
      return;
    }

    if (isRecommendationMenu(userMessage)) {
      setRecommendationContext(RECOMMENDATION_MENU_VALUE);

      setMessages((prev) => [
        ...prev,
        { role: "user", text: shownMessage },
        {
          role: "assistant",
          text: getRecommendationMenuQuestion(responseLanguage),
          actions: getRecommendationMenuActions(responseLanguage),
        },
      ]);

      setChatInput("");
      onAssistantResponse?.();
      return;
    }

    const selectedAssistantTopicId = getAssistantTopicId(userMessage);
    const selectedRecommendationModule = findExactRecommendationModule(
      userMessage,
      responseLanguage,
      recommendationModules
    );

    if (selectedRecommendationModule) {
      setRecommendationContext(selectedRecommendationModule.id);

      setMessages((prev) => [
        ...prev,
        { role: "user", text: shownMessage },
        {
          role: "assistant",
          text: getModuleQuestion(selectedRecommendationModule.id, responseLanguage),
          actions: selectedRecommendationModule.categories.map((category) => ({
            label: getLocalizedText(category.title, responseLanguage),
            value: category.id,
          })),
        },
      ]);

      setChatInput("");
      onAssistantResponse?.();
      return;
    }

    if (selectedAssistantTopicId) {
      const selectedAssistantTopic = property.assistantTopics.find(
        (topic) => topic.id === selectedAssistantTopicId
      );

      if (selectedAssistantTopic) {
        const answer = getLocalizedText(selectedAssistantTopic.answer, responseLanguage);
        const actions = getAssistantTopicActions(selectedAssistantTopic, responseLanguage);

        setMessages((prev) => [
          ...prev,
          { role: "user", text: shownMessage },
          { role: "assistant", text: "__typing__" },
        ]);

        setChatInput("");

        await new Promise((resolve) => setTimeout(resolve, 600));

        setMessages((prev) => {
          const updated = [...prev];

          updated[updated.length - 1] = {
            role: "assistant",
            text: answer,
            actions,
          };

          return updated;
        });

        onAssistantResponse?.();
        return;
      }
    }

    if (recommendationContext?.startsWith("assistant-menu:")) {
      const selectedAssistantTopic = findAssistantTopic({
          question: userMessage,
          language: responseLanguage,
          topics: property.assistantTopics,
      });

      if (selectedAssistantTopic) {
        const answer = getLocalizedText(selectedAssistantTopic.answer, responseLanguage);
        const actions = getAssistantTopicActions(selectedAssistantTopic, responseLanguage);

        setMessages((prev) => [
          ...prev,
          { role: "user", text: shownMessage },
          { role: "assistant", text: "__typing__" },
        ]);

        setChatInput("");

        await new Promise((resolve) => setTimeout(resolve, 600));

        setMessages((prev) => {
          const updated = [...prev];

          updated[updated.length - 1] = {
            role: "assistant",
            text: answer,
            actions,
          };

          return updated;
        });

        onAssistantResponse?.();
        return;
      }
    }

    const moduleIntent = findRecommendationModule(
      userMessage,
      responseLanguage,
      recommendationModules
    );

    if (
      hasLocationOnlyIntent({
        message: userMessage,
        hasRecommendationContext: Boolean(recommendationContext),
        hasModuleIntent: Boolean(moduleIntent),
      })
    ) {
      const actions = recommendationModules.map((module) => ({
        label: getLocalizedText(module.title, responseLanguage),
        value: `${module.id} nearby`,
      }));

      setMessages((prev) => [
        ...prev,
        { role: "user", text: shownMessage },
        {
          role: "assistant",
          text:
            responseLanguage === "el"
              ? "\u03a4\u03b9 \u03b8\u03b1 \u03b8\u03ad\u03bb\u03b1\u03c4\u03b5 \u03ba\u03bf\u03bd\u03c4\u03ac \u03c3\u03c4\u03bf \u03be\u03b5\u03bd\u03bf\u03b4\u03bf\u03c7\u03b5\u03af\u03bf;"
              : responseLanguage === "tr"
                ? "Otele yakın ne arıyorsunuz?"
                : labels.locationClarification,
          actions,
        },
      ]);

      setChatInput("");
      onAssistantResponse?.();
      return;
    }

    const activeModule =
      recommendationContext?.startsWith("assistant-menu:") ||
      recommendationContext === RECOMMENDATION_MENU_VALUE
        ? null
        : recommendationModules.find(
            (module) => module.id === (recommendationContext ?? moduleIntent?.id)
          ) ?? null;

    const selectedCategory =
      findBestRecommendationCategory(
        userMessage,
        responseLanguage,
        recommendationModules,
        activeModule?.id ?? moduleIntent?.id ?? null
      ) ??
      findRecommendationCategory(
        userMessage,
        responseLanguage,
        recommendationModules,
        activeModule?.id ?? null
      );

    const selectedModule = selectedCategory ? null : moduleIntent;

    let answer: string;
    let actions:
      | {
          label: string;
          value: string;
        }[]
      | undefined;

    if (selectedCategory) {
      answer = formatRecommendationCategory(selectedCategory, responseLanguage);
    } else if (selectedModule) {
      setRecommendationContext(selectedModule.id);
      answer = getModuleQuestion(selectedModule.id, responseLanguage);

      actions = selectedModule.categories.map((category) => ({
        label: getLocalizedText(category.title, responseLanguage),
        value: category.id,
      }));
    } else if (activeModule) {
      answer = getModuleQuestion(activeModule.id, responseLanguage);

      actions = activeModule.categories.map((category) => ({
        label: getLocalizedText(category.title, responseLanguage),
        value: category.id,
      }));
    } else {
      answer = await getAnswer(userMessage, responseLanguage);
    }

    setMessages((prev) => [
      ...prev,
      { role: "user", text: shownMessage },
      { role: "assistant", text: "__typing__" },
    ]);

    setChatInput("");

    await new Promise((resolve) => setTimeout(resolve, 600));

    setMessages((prev) => {
      const updated = [...prev];

      updated[updated.length - 1] = {
        role: "assistant",
        text: answer,
        actions,
      };

      return updated;
    });

    onAssistantResponse?.();
  }

  return {
    messages,
    chatInput,
    recommendationContext,
    mainChips,
    weather,
    setChatInput,
    setRecommendationContext,
    handleSend,
  };
}



