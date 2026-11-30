"use client";

/* The template synchronizes persisted guest preferences and popup content. */
/* eslint-disable react-hooks/set-state-in-effect, react-hooks/exhaustive-deps */

import type { Language, PremiumClientProperty } from "@/lib/Clients/types";
import type {
    AssistantMessage,
    ChatChip,
    RecommendationContext,
} from "@/lib/Modules/Assistant/types";
import {
    detectMessageLanguage,
    findAssistantTopic,
    findBestAssistantTopicAnswer,
    findExactRecommendationModule,
    findRecommendationCategory,
    findRecommendationModule,
    getPreferredBrowserLanguage,
    isSupportedLanguage,
    getLocalizedText,
    hasLocationOnlyIntent,
    normalizeAssistantText,
} from "@/lib/Modules/Assistant/matching";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { getRecommendationAnswer } from "@/lib/Modules/Recommendations/engine";
import { formatRecommendationCategory } from "@/lib/Modules/Recommendations/formatter";
import { getWeatherAdvisories } from "@/lib/Modules/Weather/weatherAdvisoryEngine";
import { fetchLiveWeather } from "@/lib/Modules/Weather/liveWeather";
import { getPublicEmergencyText } from "@/lib/Modules/Emergency/publicEmergency";
import ContactActions from "./components/ContactActions";
import QuickInfoGrid from "./components/QuickInfoGrid";
import PremiumHero from "./components/PremiumHero";
import WeatherNote from "./components/WeatherNote";
import AssistantChat from "./components/AssistantChat";
import { useReceptionContact } from "./components/useReceptionContact";
import {
    trackInternalAnalytics,
    type InternalAnalyticsData,
    type InternalAnalyticsEventName,
} from "@/lib/Modules/Analytics/client";

type DisplayQuickButton = {
    key: string;
    icon: string;
    label: string;
    answer: string;
};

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

function getUnknownAnswer(answerLanguage: Language) {
    if (answerLanguage === "el") {
        return "\u0394\u03b5\u03bd \u03ad\u03c7\u03c9 \u03b1\u03c5\u03c4\u03ae \u03c4\u03b7\u03bd \u03c0\u03bb\u03b7\u03c1\u03bf\u03c6\u03bf\u03c1\u03af\u03b1 \u03b1\u03ba\u03cc\u03bc\u03b1.\n\n\u039c\u03c0\u03bf\u03c1\u03ce \u03bd\u03b1 \u03b2\u03bf\u03b7\u03b8\u03ae\u03c3\u03c9 \u03bc\u03b5 \u03c0\u03bb\u03b7\u03c1\u03bf\u03c6\u03bf\u03c1\u03af\u03b5\u03c2 \u03b4\u03b9\u03b1\u03bc\u03bf\u03bd\u03ae\u03c2, \u03c0\u03c1\u03bf\u03c4\u03ac\u03c3\u03b5\u03b9\u03c2, \u03c4\u03b1\u03be\u03af, \u03bf\u03b4\u03b7\u03b3\u03af\u03b5\u03c2 \u03ba\u03b1\u03b9 \u03b5\u03c0\u03b9\u03ba\u03bf\u03b9\u03bd\u03c9\u03bd\u03af\u03b1 \u03bc\u03b5 \u03c4\u03b7 \u03c1\u03b5\u03c3\u03b5\u03c8\u03b9\u03cc\u03bd.\n\n\u0393\u03b9\u03b1 \u03bf\u03c4\u03b9\u03b4\u03ae\u03c0\u03bf\u03c4\u03b5 \u03ac\u03bb\u03bb\u03bf, \u03c0\u03b1\u03c1\u03b1\u03ba\u03b1\u03bb\u03ce \u03b5\u03c0\u03b9\u03ba\u03bf\u03b9\u03bd\u03c9\u03bd\u03ae\u03c3\u03c4\u03b5 \u03bc\u03b5 \u03c4\u03b7 \u03c1\u03b5\u03c3\u03b5\u03c8\u03b9\u03cc\u03bd.";
    }

    if (answerLanguage === "tr") {
        return "Bu bilgi henüz bende yok.\n\nKonaklama bilgileri, öneriler, taksi, yol tarifleri ve resepsiyon iletişimi konusunda yardımcı olabilirim.\n\nBaşka bir konu için lütfen resepsiyonla iletişime geçin.";
    }

    return "I may not have that exact detail yet.\n\nI can help with stay information, local recommendations, taxi, directions, and reception contact.\n\nFor anything else, reception will be happy to help.";
}

function getWeatherUnavailableAnswer(answerLanguage: Language) {
    if (answerLanguage === "el") {
        return "\u0394\u03b5\u03bd \u03bc\u03c0\u03cc\u03c1\u03b5\u03c3\u03b1 \u03bd\u03b1 \u03c6\u03bf\u03c1\u03c4\u03ce\u03c3\u03c9 \u03b6\u03c9\u03bd\u03c4\u03b1\u03bd\u03ae \u03c0\u03c1\u03cc\u03b3\u03bd\u03c9\u03c3\u03b7 \u03ba\u03b1\u03b9\u03c1\u03bf\u03cd \u03b1\u03c5\u03c4\u03ae \u03c4\u03b7 \u03c3\u03c4\u03b9\u03b3\u03bc\u03ae. \u03a0\u03b1\u03c1\u03b1\u03ba\u03b1\u03bb\u03ce \u03c1\u03c9\u03c4\u03ae\u03c3\u03c4\u03b5 \u03c4\u03b7 \u03c1\u03b5\u03c3\u03b5\u03c8\u03b9\u03cc\u03bd.";
    }

    if (answerLanguage === "tr") {
        return "Canlı hava durumunu şu anda yükleyemedim. Lütfen resepsiyona sorun.";
    }

    return "I could not load the live weather right now. Reception can help with the best local advice.";
}

export default function PremiumPage({
    property,
}: {
    property: PremiumClientProperty;
}) {
    const defaultIsDark = property.branding.defaultTheme !== "light";
    const [language, setLanguage] = useState<Language>("en");
    const [isDark, setIsDark] = useState<boolean>(defaultIsDark);
    const [preferencesLoaded, setPreferencesLoaded] = useState(false);
    const [greetingPeriod, setGreetingPeriod] = useState<"morning" | "evening">(
        "morning"
    );

    const [recommendationContext, setRecommendationContext] =
        useState<RecommendationContext>(null);

    const [chatInput, setChatInput] = useState("");
    const [isPopupOpen, setIsPopupOpen] = useState(false);
    const [popupTitle, setPopupTitle] = useState("");
    const [popupText, setPopupText] = useState("");
    const [popupKind, setPopupKind] = useState<"info" | "reception">("info");

    const assistantSectionRef = useRef<HTMLDivElement>(null);
    const pageBottomRef = useRef<HTMLDivElement>(null);
    const shouldScrollPageRef = useRef(false);

    const trackInteraction = useCallback(
        (
            eventName: InternalAnalyticsEventName,
            data?: InternalAnalyticsData
        ) => {
            trackInternalAnalytics({
                eventName,
                propertyId: property.id,
                selectedLanguage: language,
                data: {
                    template: property.pageTemplate,
                    propertyType: property.propertyType,
                    ...data,
                },
            });
        },
        [language, property.id, property.pageTemplate, property.propertyType]
    );

    function getGreetingPeriod() {
        const now = new Date();
        const minutes = now.getHours() * 60 + now.getMinutes();

        return minutes > 12 * 60 ? "evening" : "morning";
    }

    function applyTimeAwareGreeting(message: string, nextLanguage: Language) {
        if (greetingPeriod !== "evening") return message;

        if (nextLanguage === "el") {
            return message.replace(/^Καλημέρα!/, "Καλησπέρα!");
        }

        if (nextLanguage === "en") {
            return message.replace(/^Kalimera!/, "Kalispera!");
        }

        return message;
    }

    function scrollToAssistant() {
        trackInteraction("assistant_shortcut_click");
        assistantSectionRef.current?.scrollIntoView({
            behavior: "smooth",
            block: "start",
        });
    }

    function getInitialMessage(nextLanguage: Language) {
        const message =
            property.branding.initialMessage?.[nextLanguage] ??
            (nextLanguage === "el"
                ? "\u0393\u03b5\u03b9\u03b1 \u03c3\u03b1\u03c2! \u03a0\u03ce\u03c2 \u03bc\u03c0\u03bf\u03c1\u03ce \u03bd\u03b1 \u03b2\u03bf\u03b7\u03b8\u03ae\u03c3\u03c9;\n\n\u039c\u03c0\u03bf\u03c1\u03b5\u03af\u03c4\u03b5 \u03bd\u03b1 \u03bc\u03b5 \u03c1\u03c9\u03c4\u03ae\u03c3\u03b5\u03c4\u03b5 \u03bf\u03c4\u03b9\u03b4\u03ae\u03c0\u03bf\u03c4\u03b5 \u03b3\u03b9\u03b1 \u03c4\u03b7 \u03b4\u03b9\u03b1\u03bc\u03bf\u03bd\u03ae \u03c3\u03b1\u03c2 \u03ae \u03c4\u03b7\u03bd \u03c0\u03b5\u03c1\u03b9\u03bf\u03c7\u03ae."
                : nextLanguage === "tr"
                  ? "Merhaba! Bugün size nasıl yardımcı olabilirim?\n\nKonaklamanız veya bölge hakkında bana her şeyi sorabilirsiniz."
                  : "Hello! How can I help you today?\n\nYou can ask me anything about your stay or the local area.");

        return applyTimeAwareGreeting(message, nextLanguage);
    }

    function getMainChips(nextLanguage: Language): ChatChip[] {
        return [
            ...(property.assistantMenus ?? []).map((menu) => ({
                label: getLocalizedText(menu.title, nextLanguage),
                value: getAssistantMenuValue(menu.id),
            })),
            ...(property.recommendationModules.length > 0
                ? [
                    {
                        label:
                            nextLanguage === "el"
                                ? "Προτάσεις"
                                : nextLanguage === "tr"
                                  ? "Öneriler"
                                  : "Recommendations",
                        value: RECOMMENDATION_MENU_VALUE,
                    },
                ]
                : []),
        ];
    }

    const [messages, setMessages] = useState<AssistantMessage[]>([
        {
            role: "assistant",
            text: getInitialMessage("en"),
            actions: getMainChips("en"),
        },
    ]);

    const [weather, setWeather] = useState<{
        temperature: number;
        windSpeed: number;
        windDirectionDegrees: number;
        weatherAdvisories: string[];
        isWindy: boolean;
    } | null>(null);

    const labels = {
        en: {
            you: "You",
            contactReceptionLink: "Contact reception",
            needSomethingElse: "Need something else?",
            receptionPopupTitle: "Reception",
            telephone: "Telephone",
            receptionHours: "Reception hours",
            receptionPhoneWhatsapp: "Reception phone / WhatsApp",
            emergencyPhoneWhatsapp: "Emergency phone / WhatsApp",
            receptionOpenNow: "The reception is open now.",
            receptionClosedNow: "Reception is closed right now. Please use this contact only for urgent hotel matters.",
            useThisPhoneWhatsapp: "Use this phone / WhatsApp",
            contactReception: "Reception info",
            urgentHotelHelp: "Urgent hotel help",
            essential: "Essential Information",
            essentialSub: "Answers to the questions we get asked the most.",
            assistant:
                property.branding.assistantName ??
                `${property.branding.name} Assistant`,
            assistantCta: "Ask the assistant",
            placeholder: "Ask anything...",
            send: "Send",
            call: "Call",
            reception: "Reception",
            whatsapp: "WhatsApp",
            messageUs: "Message us",
            urgentOnly: "Urgent only",
            repliesAfterReceptionOpens: "Replies after 08:00",
            maps: "Maps",
            findUs: "Find us",
            introTitle:
                property.branding.introTitle?.en ??
                `Welcome to ${property.branding.name}`,
            introText:
                property.branding.introText?.en ??
                "Ask me anything about your stay, local recommendations, directions, or useful guest information.",
            footer:
                property.branding.footer?.en ??
                `We wish you a pleasant stay at ${property.name}.`,
            light: "Light",
            dark: "Dark",
            initial: getInitialMessage("en"),
            unknown:
                "I may not have that exact detail yet.\n\nI can help with stay information, local recommendations, taxi, directions, and reception contact.\n\nFor anything else, reception will be happy to help.",
            recommendationPrompt: "What kind of recommendation are you looking for?",
            recommendationLabel: "Recommendations",
            backToMain: "Back to main options",
            backConfirmation: "Back to main options.",
            freeAskHint: "Feel free to ask me anything related to your stay.",
            directions: "Get directions",
            website: "Visit website",
            weatherUnavailable:
                "I could not load the live weather right now. Reception can help with the best local advice.",
            publicEmergency: "Public emergency numbers",
            publicEmergencyTitle: "Public emergency",
        },
        el: {
            you: "\u0395\u03c3\u03b5\u03af\u03c2",
            contactReceptionLink: "\u03b5\u03c0\u03b9\u03ba\u03bf\u03b9\u03bd\u03c9\u03bd\u03ae\u03c3\u03c4\u03b5 \u03bc\u03b5 \u03c4\u03b7 \u03c1\u03b5\u03c3\u03b5\u03c8\u03b9\u03cc\u03bd",
            needSomethingElse: "\u03a7\u03c1\u03b5\u03b9\u03ac\u03b6\u03b5\u03c3\u03c4\u03b5 \u03ba\u03ac\u03c4\u03b9 \u03b1\u03ba\u03cc\u03bc\u03b1;",
            receptionPopupTitle: "\u03a1\u03b5\u03c3\u03b5\u03c8\u03b9\u03cc\u03bd",
            telephone: "\u03a4\u03b7\u03bb\u03ad\u03c6\u03c9\u03bd\u03bf",
            receptionHours: "\u03a9\u03c1\u03ac\u03c1\u03b9\u03bf \u03c1\u03b5\u03c3\u03b5\u03c8\u03b9\u03cc\u03bd",
            receptionPhoneWhatsapp: "\u03a4\u03b7\u03bb\u03ad\u03c6\u03c9\u03bd\u03bf / WhatsApp \u03c1\u03b5\u03c3\u03b5\u03c8\u03b9\u03cc\u03bd",
            emergencyPhoneWhatsapp: "\u03a4\u03b7\u03bb\u03ad\u03c6\u03c9\u03bd\u03bf / WhatsApp \u03b3\u03b9\u03b1 \u03b5\u03c0\u03b5\u03af\u03b3\u03bf\u03bd\u03c4\u03b1",
            receptionOpenNow: "\u0397 \u03c1\u03b5\u03c3\u03b5\u03c8\u03b9\u03cc\u03bd \u03b5\u03af\u03bd\u03b1\u03b9 \u03b1\u03bd\u03bf\u03b9\u03c7\u03c4\u03ae.",
            receptionClosedNow: "\u0397 \u03c1\u03b5\u03c3\u03b5\u03c8\u03b9\u03cc\u03bd \u03b5\u03af\u03bd\u03b1\u03b9 \u03ba\u03bb\u03b5\u03b9\u03c3\u03c4\u03ae. \u039c\u03cc\u03bd\u03bf \u03b3\u03b9\u03b1 \u03b5\u03c0\u03b5\u03af\u03b3\u03bf\u03bd\u03c4\u03b1.",
            useThisPhoneWhatsapp: "\u03a7\u03c1\u03b7\u03c3\u03b9\u03bc\u03bf\u03c0\u03bf\u03b9\u03ae\u03c3\u03c4\u03b5 \u03b1\u03c5\u03c4\u03cc \u03c4\u03bf \u03c4\u03b7\u03bb\u03ad\u03c6\u03c9\u03bd\u03bf / WhatsApp",
            contactReception: "\u03a0\u03bb\u03b7\u03c1\u03bf\u03c6\u03bf\u03c1\u03af\u03b5\u03c2 \u03c1\u03b5\u03c3\u03b5\u03c8\u03b9\u03cc\u03bd",
            urgentHotelHelp: "\u0395\u03c0\u03b5\u03af\u03b3\u03bf\u03c5\u03c3\u03b1 \u03b2\u03bf\u03ae\u03b8\u03b5\u03b9\u03b1 \u03be\u03b5\u03bd\u03bf\u03b4\u03bf\u03c7\u03b5\u03af\u03bf\u03c5",
            essential: "\u0392\u03b1\u03c3\u03b9\u03ba\u03ad\u03c2 \u03a0\u03bb\u03b7\u03c1\u03bf\u03c6\u03bf\u03c1\u03af\u03b5\u03c2",
            essentialSub: "\u0393\u03c1\u03ae\u03b3\u03bf\u03c1\u03b5\u03c2 \u03b1\u03c0\u03b1\u03bd\u03c4\u03ae\u03c3\u03b5\u03b9\u03c2 \u03c3\u03c4\u03b9\u03c2 \u03c0\u03b9\u03bf \u03c3\u03c5\u03c7\u03bd\u03ad\u03c2 \u03b5\u03c1\u03c9\u03c4\u03ae\u03c3\u03b5\u03b9\u03c2.",
            assistant:
                property.branding.assistantName ?? `\u0392\u03bf\u03b7\u03b8\u03cc\u03c2 ${property.branding.name}`,
            assistantCta: "\u03a1\u03c9\u03c4\u03ae\u03c3\u03c4\u03b5 \u03c4\u03bf\u03bd \u03b2\u03bf\u03b7\u03b8\u03cc",
            placeholder: "\u03a1\u03c9\u03c4\u03ae\u03c3\u03c4\u03b5 \u03ba\u03ac\u03c4\u03b9...",
            send: "\u0391\u03c0\u03bf\u03c3\u03c4\u03bf\u03bb\u03ae",
            call: "\u039a\u03bb\u03ae\u03c3\u03b7",
            reception: "\u03a1\u03b5\u03c3\u03b5\u03c8\u03b9\u03cc\u03bd",
            whatsapp: "WhatsApp",
            messageUs: "\u039c\u03ae\u03bd\u03c5\u03bc\u03b1",
            urgentOnly: "\u039c\u03cc\u03bd\u03bf \u03b5\u03c0\u03b5\u03af\u03b3\u03bf\u03bd\u03c4\u03b1",
            repliesAfterReceptionOpens: "\u0391\u03c0\u03ac\u03bd\u03c4\u03b7\u03c3\u03b7 \u03bc\u03b5\u03c4\u03ac \u03c4\u03b9\u03c2 08:00",
            maps: "\u03a7\u03ac\u03c1\u03c4\u03b7\u03c2",
            findUs: "\u0392\u03c1\u03b5\u03af\u03c4\u03b5 \u03bc\u03b1\u03c2",
            introTitle:
                property.branding.introTitle?.el ??
                `\u039a\u03b1\u03bb\u03ce\u03c2 \u03ae\u03c1\u03b8\u03b1\u03c4\u03b5 \u03c3\u03c4\u03bf ${property.branding.name}`,
            introText:
                property.branding.introText?.el ??
                "\u03a1\u03c9\u03c4\u03ae\u03c3\u03c4\u03b5 \u03bc\u03b5 \u03b3\u03b9\u03b1 \u03c4\u03b7 \u03b4\u03b9\u03b1\u03bc\u03bf\u03bd\u03ae \u03c3\u03b1\u03c2, \u03c4\u03bf\u03c0\u03b9\u03ba\u03ad\u03c2 \u03c0\u03c1\u03bf\u03c4\u03ac\u03c3\u03b5\u03b9\u03c2, \u03bf\u03b4\u03b7\u03b3\u03af\u03b5\u03c2 \u03ae \u03c7\u03c1\u03ae\u03c3\u03b9\u03bc\u03b5\u03c2 \u03c0\u03bb\u03b7\u03c1\u03bf\u03c6\u03bf\u03c1\u03af\u03b5\u03c2.",
            footer:
                property.branding.footer?.el ??
                `\u03a3\u03b1\u03c2 \u03b5\u03c5\u03c7\u03cc\u03bc\u03b1\u03c3\u03c4\u03b5 \u03b5\u03c5\u03c7\u03ac\u03c1\u03b9\u03c3\u03c4\u03b7 \u03b4\u03b9\u03b1\u03bc\u03bf\u03bd\u03ae \u03c3\u03c4\u03bf ${property.name}.`,
            light: "Light",
            dark: "Dark",
            initial: getInitialMessage("el"),
            unknown:
                "\u0394\u03b5\u03bd \u03ad\u03c7\u03c9 \u03b1\u03c5\u03c4\u03ae \u03c4\u03b7\u03bd \u03c0\u03bb\u03b7\u03c1\u03bf\u03c6\u03bf\u03c1\u03af\u03b1 \u03b1\u03ba\u03cc\u03bc\u03b1.\n\n\u039c\u03c0\u03bf\u03c1\u03ce \u03bd\u03b1 \u03b2\u03bf\u03b7\u03b8\u03ae\u03c3\u03c9 \u03bc\u03b5 \u03c0\u03bb\u03b7\u03c1\u03bf\u03c6\u03bf\u03c1\u03af\u03b5\u03c2 \u03b4\u03b9\u03b1\u03bc\u03bf\u03bd\u03ae\u03c2, \u03c0\u03c1\u03bf\u03c4\u03ac\u03c3\u03b5\u03b9\u03c2, \u03c4\u03b1\u03be\u03af, \u03bf\u03b4\u03b7\u03b3\u03af\u03b5\u03c2 \u03ba\u03b1\u03b9 \u03b5\u03c0\u03b9\u03ba\u03bf\u03b9\u03bd\u03c9\u03bd\u03af\u03b1 \u03bc\u03b5 \u03c4\u03b7 \u03c1\u03b5\u03c3\u03b5\u03c8\u03b9\u03cc\u03bd.",
            recommendationPrompt: "\u03a4\u03b9 \u03b5\u03af\u03b4\u03bf\u03c5\u03c2 \u03c0\u03c1\u03cc\u03c4\u03b1\u03c3\u03b7 \u03c8\u03ac\u03c7\u03bd\u03b5\u03c4\u03b5;",
            recommendationLabel: "\u03a0\u03c1\u03bf\u03c4\u03ac\u03c3\u03b5\u03b9\u03c2",
            backToMain: "\u03a0\u03af\u03c3\u03c9 \u03c3\u03c4\u03b9\u03c2 \u03b2\u03b1\u03c3\u03b9\u03ba\u03ad\u03c2 \u03b5\u03c0\u03b9\u03bb\u03bf\u03b3\u03ad\u03c2",
            backConfirmation: "\u0395\u03c0\u03b9\u03c3\u03c4\u03c1\u03ad\u03c8\u03b1\u03bc\u03b5 \u03c3\u03c4\u03b9\u03c2 \u03b2\u03b1\u03c3\u03b9\u03ba\u03ad\u03c2 \u03b5\u03c0\u03b9\u03bb\u03bf\u03b3\u03ad\u03c2.",
            freeAskHint: "\u039c\u03c0\u03bf\u03c1\u03b5\u03af\u03c4\u03b5 \u03bd\u03b1 \u03bc\u03b5 \u03c1\u03c9\u03c4\u03ae\u03c3\u03b5\u03c4\u03b5 \u03bf\u03c4\u03b9\u03b4\u03ae\u03c0\u03bf\u03c4\u03b5 \u03b3\u03b9\u03b1 \u03c4\u03b7 \u03b4\u03b9\u03b1\u03bc\u03bf\u03bd\u03ae \u03c3\u03b1\u03c2 \u03c3\u03c4\u03b7 \u03a3\u03ac\u03bc\u03bf.",
            directions: "\u039f\u03b4\u03b7\u03b3\u03af\u03b5\u03c2 \u03c3\u03c4\u03bf Google Maps",
            website: "\u0395\u03c0\u03af\u03c3\u03ba\u03b5\u03c8\u03b7 \u03b9\u03c3\u03c4\u03bf\u03c3\u03b5\u03bb\u03af\u03b4\u03b1\u03c2",
            weatherUnavailable:
                "\u0394\u03b5\u03bd \u03bc\u03c0\u03cc\u03c1\u03b5\u03c3\u03b1 \u03bd\u03b1 \u03c6\u03bf\u03c1\u03c4\u03ce\u03c3\u03c9 \u03b6\u03c9\u03bd\u03c4\u03b1\u03bd\u03ae \u03c0\u03c1\u03cc\u03b3\u03bd\u03c9\u03c3\u03b7 \u03ba\u03b1\u03b9\u03c1\u03bf\u03cd \u03b1\u03c5\u03c4\u03ae \u03c4\u03b7 \u03c3\u03c4\u03b9\u03b3\u03bc\u03ae. \u03a0\u03b1\u03c1\u03b1\u03ba\u03b1\u03bb\u03ce \u03c1\u03c9\u03c4\u03ae\u03c3\u03c4\u03b5 \u03c4\u03b7 \u03c1\u03b5\u03c3\u03b5\u03c8\u03b9\u03cc\u03bd.",
            publicEmergency: "Δημόσιοι αριθμοί ανάγκης",
            publicEmergencyTitle: "Έκτακτη ανάγκη",
        },
        tr: {
            you: "Siz",
            contactReceptionLink: "resepsiyonla iletişime geçin",
            needSomethingElse: "Başka bir şeye mi ihtiyacınız var?",
            receptionPopupTitle: "Resepsiyon",
            telephone: "Telefon",
            receptionHours: "Resepsiyon saatleri",
            receptionPhoneWhatsapp: "Resepsiyon telefon / WhatsApp",
            emergencyPhoneWhatsapp: "Acil durum telefon / WhatsApp",
            receptionOpenNow: "Resepsiyon şu anda açık.",
            receptionClosedNow: "Resepsiyon şu anda kapalı. Sadece acil durumlar için.",
            useThisPhoneWhatsapp: "Bu telefon / WhatsApp numarasını kullanın",
            contactReception: "Resepsiyon bilgileri",
            urgentHotelHelp: "Acil otel desteği",
            essential: "Temel Bilgiler",
            essentialSub: "En sık sorulan soruların cevapları.",
            assistant:
                property.branding.assistantName ??
                `${property.branding.name} Asistanı`,
            assistantCta: "Asistana sorun",
            placeholder: "Bir şey sorun...",
            send: "Gönder",
            call: "Ara",
            reception: "Resepsiyon",
            whatsapp: "WhatsApp",
            messageUs: "Mesaj gönder",
            urgentOnly: "Sadece acil",
            repliesAfterReceptionOpens: "Yanıt 08:00 sonrası",
            maps: "Harita",
            findUs: "Bizi bulun",
            introTitle:
                property.branding.introTitle?.tr ??
                property.branding.introTitle?.en ??
                `${property.branding.name}'e hoş geldiniz`,
            introText:
                property.branding.introText?.tr ??
                property.branding.introText?.en ??
                "Konaklamanız, yerel öneriler, yol tarifleri veya faydalı misafir bilgileri hakkında bana soru sorabilirsiniz.",
            footer:
                property.branding.footer?.tr ??
                property.branding.footer?.en ??
                `${property.name}'de keyifli bir konaklama dileriz.`,
            light: "Açık",
            dark: "Koyu",
            initial: getInitialMessage("tr"),
            unknown:
                "Bu bilgi henüz bende yok.\n\nKonaklama bilgileri, öneriler, taksi, yol tarifleri ve resepsiyon iletişimi konusunda yardımcı olabilirim.\n\nBaşka bir konu için lütfen resepsiyonla iletişime geçin.",
            recommendationPrompt: "Ne tür bir öneri arıyorsunuz?",
            recommendationLabel: "Öneriler",
            backToMain: "Ana seçeneklere dön",
            backConfirmation: "Ana seçeneklere dönüldü.",
            freeAskHint: "Konaklamanızla ilgili her şeyi sorabilirsiniz.",
            directions: "Yol tarifi al",
            website: "Web sitesini aç",
            weatherUnavailable:
                "Canlı hava durumunu şu anda yükleyemedim. Lütfen resepsiyona sorun.",
            publicEmergency: "Resmi acil numaralar",
            publicEmergencyTitle: "Acil durum",
        },
    }[language];

    const pageBg = isDark
        ? "bg-[#17182b] text-violet-50"
        : "bg-[radial-gradient(circle_at_top,#f5edff_0%,#ffffff_45%,#f8f5ff_100%)] text-[#10183f]";

    const cardBg = isDark
        ? "bg-[#24263d] text-violet-50"
        : "bg-white/90 text-[#10183f]";

    const softCardBg = isDark
        ? "bg-[#2c2e48] text-violet-50 border-violet-300/10"
        : "bg-white text-violet-950 border-violet-100";

    const mutedText = isDark ? "text-violet-100/75" : "text-slate-600";
    const { receptionIsClosed, callPhone, receptionHoursText } =
        useReceptionContact(property);
    const receptionPopupText = [
        receptionIsClosed ? labels.receptionClosedNow : labels.receptionOpenNow,
        receptionHoursText ? `${labels.receptionHours}: ${receptionHoursText}` : null,
        `${labels.useThisPhoneWhatsapp}\n${callPhone}`,
    ]
        .filter(Boolean)
        .join("\n\n");

    const quickButtons = useMemo<DisplayQuickButton[]>(
        () =>
            property.quickButtons.map((button) => ({
                key: button.key,
                icon: button.icon,
                label:
                    button.key === "reception-info"
                        ? receptionIsClosed
                            ? labels.urgentHotelHelp
                            : labels.contactReception
                        : getLocalizedText(button.label, language),
                answer:
                    button.key === "reception-info"
                        ? receptionPopupText
                        : getLocalizedText(button.answer, language),
            })),
        [
            property.quickButtons,
            language,
            labels.contactReception,
            labels.urgentHotelHelp,
            receptionIsClosed,
            receptionPopupText,
        ]
    );
    const publicEmergencyText = getPublicEmergencyText(property, language);
    const receptionPhoneLines = property.host.phones?.length
        ? property.host.phones.join("\n")
        : property.host.phone;

    const mainChips: ChatChip[] = getMainChips(language);
    useEffect(() => {
        document.title = `${property.name} | NoReception`;
    }, [property.name]);

    useEffect(() => {
        const updateGreetingPeriod = () => {
            setGreetingPeriod(getGreetingPeriod());
        };

        updateGreetingPeriod();
        const intervalId = window.setInterval(updateGreetingPeriod, 60_000);

        return () => {
            window.clearInterval(intervalId);
        };
    }, []);

    useEffect(() => {
        let cancelled = false;

        queueMicrotask(() => {
            if (cancelled) return;

            const savedLanguage = localStorage.getItem(
                `${property.id}-language`
            ) as Language | null;
            const savedTheme = localStorage.getItem(`${property.id}-theme`);

            const preferredLanguage = isSupportedLanguage(savedLanguage)
                ? savedLanguage
                : getPreferredBrowserLanguage("en");

            setLanguage(preferredLanguage);
            setMessages([
                {
                    role: "assistant",
                    text: getInitialMessage(preferredLanguage),
                    actions: getMainChips(preferredLanguage),
                },
            ]);

            if (savedTheme === "dark") {
                setIsDark(true);
            } else if (savedTheme === "light") {
                setIsDark(false);
            } else {
                setIsDark(defaultIsDark);
            }

            setPreferencesLoaded(true);
        });

        return () => {
            cancelled = true;
        };
    }, [property.id, defaultIsDark]);

    useEffect(() => {
        if (!preferencesLoaded) return;
        localStorage.setItem(`${property.id}-language`, language);
    }, [property.id, language, preferencesLoaded]);

    useEffect(() => {
        if (!preferencesLoaded) return;

        setMessages((prev) => {
            if (prev.length !== 1 || prev[0]?.role !== "assistant") {
                return prev;
            }

            return [
                {
                    role: "assistant",
                    text: getInitialMessage(language),
                    actions: getMainChips(language),
                },
            ];
        });
    }, [greetingPeriod, preferencesLoaded, language]);

    useEffect(() => {
        if (!preferencesLoaded) return;
        localStorage.setItem(`${property.id}-theme`, isDark ? "dark" : "light");
    }, [property.id, isDark, preferencesLoaded]);

    useEffect(() => {
        if (!shouldScrollPageRef.current) return;

        requestAnimationFrame(() => {
            pageBottomRef.current?.scrollIntoView({
                behavior: "smooth",
                block: "end",
            });

            shouldScrollPageRef.current = false;
        });
    }, [messages]);

    const loadWeatherWidget = useCallback(async () => {
        if (!property.weather?.enabled) return;
        if (!property.weather.latitude || !property.weather.longitude) return;

        const liveWeather = await fetchLiveWeather({
            latitude: property.weather.latitude,
            longitude: property.weather.longitude,
            timezone: property.weather.timezone ?? "auto",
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
                property.weather.advisories ?? []
            ),
            isWindy: liveWeather.windSpeed >= 25,
        });
    }, [language, property.weather]);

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
        if (!weather) return getWeatherUnavailableAnswer(answerLanguage);

        const windText =
            weather.windDirectionDegrees >= 135 && weather.windDirectionDegrees <= 225
                ? answerLanguage === "el"
                    ? "\u03bd\u03cc\u03c4\u03b9\u03bf\u03c2"
                    : answerLanguage === "tr"
                      ? "güney"
                    : "south"
                : weather.windDirectionDegrees >= 315 ||
                    weather.windDirectionDegrees <= 45
                    ? answerLanguage === "el"
                        ? "\u03b2\u03cc\u03c1\u03b5\u03b9\u03bf\u03c2"
                        : answerLanguage === "tr"
                          ? "kuzey"
                        : "north"
                    : weather.windDirectionDegrees > 45 &&
                        weather.windDirectionDegrees < 135
                        ? answerLanguage === "el"
                            ? "\u03b1\u03bd\u03b1\u03c4\u03bf\u03bb\u03b9\u03ba\u03cc\u03c2"
                            : answerLanguage === "tr"
                              ? "doğu"
                            : "east"
                        : answerLanguage === "el"
                            ? "\u03b4\u03c5\u03c4\u03b9\u03ba\u03cc\u03c2"
                            : answerLanguage === "tr"
                              ? "batı"
                            : "west";

        return answerLanguage === "el"
            ? `\u039f \u03ba\u03b1\u03b9\u03c1\u03cc\u03c2 \u03c4\u03ce\u03c1\u03b1:

\u0398\u03b5\u03c1\u03bc\u03bf\u03ba\u03c1\u03b1\u03c3\u03af\u03b1: ${weather.temperature}\u00b0C
\u0386\u03bd\u03b5\u03bc\u03bf\u03c2: ${weather.windSpeed} km/h, ${windText}

${weather.weatherAdvisories.length > 0
                ? weather.weatherAdvisories.join("\n\n")
                : weather.isWindy
                    ? "\u0388\u03c7\u03b5\u03b9 \u03b1\u03c1\u03ba\u03b5\u03c4\u03cc \u03b1\u03ad\u03c1\u03b1. \u0393\u03b9\u03b1 \u03c0\u03b1\u03c1\u03b1\u03bb\u03af\u03b1, \u03ba\u03b1\u03bb\u03cc \u03b5\u03af\u03bd\u03b1\u03b9 \u03bd\u03b1 \u03c1\u03c9\u03c4\u03ae\u03c3\u03b5\u03c4\u03b5 \u03c4\u03b7 \u03c1\u03b5\u03c3\u03b5\u03c8\u03b9\u03cc\u03bd \u03c0\u03bf\u03b9\u03b5\u03c2 \u03b5\u03c0\u03b9\u03bb\u03bf\u03b3\u03ad\u03c2 \u03b5\u03af\u03bd\u03b1\u03b9 \u03c0\u03b9\u03bf \u03ae\u03c1\u03b5\u03bc\u03b5\u03c2 \u03c3\u03ae\u03bc\u03b5\u03c1\u03b1."
                    : "\u039f \u03ac\u03bd\u03b5\u03bc\u03bf\u03c2 \u03b4\u03b5\u03bd \u03c6\u03b1\u03af\u03bd\u03b5\u03c4\u03b1\u03b9 \u03b9\u03b4\u03b9\u03b1\u03af\u03c4\u03b5\u03c1\u03b1 \u03b4\u03c5\u03bd\u03b1\u03c4\u03cc\u03c2 \u03b1\u03c5\u03c4\u03ae \u03c4\u03b7 \u03c3\u03c4\u03b9\u03b3\u03bc\u03ae."
            }`
            : answerLanguage === "tr"
              ? `Güncel hava durumu:

Sıcaklık: ${weather.temperature}\u00b0C
Rüzgar: ${weather.windSpeed} km/h, ${windText}

${weather.weatherAdvisories.length > 0
                ? weather.weatherAdvisories.join("\n\n")
                : weather.isWindy
                    ? "Bugün biraz rüzgarlı. Plaj planı için daha sakin seçenekleri resepsiyona sorabilirsiniz."
                    : "Rüzgar şu anda çok güçlü görünmüyor."
            }`
            : `Current weather:

Temperature: ${weather.temperature}\u00b0C
Wind: ${weather.windSpeed} km/h, ${windText}

${weather.weatherAdvisories.length > 0
                ? weather.weatherAdvisories.join("\n\n")
                : weather.isWindy
                    ? "It is fairly windy. For beach plans, it is best to ask reception which options are calmer today."
                    : "The wind does not look very strong right now."
            }`;
    }

    function handleRecommendations(
        question: string,
        answerLanguage: Language = language
    ): string | null {
        return getRecommendationAnswer(
            question,
            answerLanguage,
            property.recommendationModules
        );
    }

    async function getAnswer(
        question: string,
        answerLanguage: Language = language
    ): Promise<string> {
        const q = normalizeAssistantText(question);

        if (
            q.includes("weather") ||
            q.includes("temperature") ||
            q.includes("forecast") ||
            q.includes("\u03ba\u03b1\u03b9\u03c1\u03bf\u03c2") ||
            q.includes("\u03ba\u03b1\u03b9\u03c1\u03bf") ||
            q.includes("\u03b8\u03b5\u03c1\u03bc\u03bf\u03ba\u03c1\u03b1\u03c3\u03b9\u03b1")
        ) {
            return await getWeatherAnswer(answerLanguage);
        }

        const assistantTopic = findAssistantTopic({
            question,
            language: answerLanguage,
            topics: property.assistantTopics,
        });

        if (assistantTopic) {
            return getLocalizedText(assistantTopic.answer, answerLanguage);
        }

        const recommendation = handleRecommendations(question, answerLanguage);
        if (recommendation) return recommendation;

        return (
            findBestAssistantTopicAnswer({
                question,
                language: answerLanguage,
                topics: property.assistantTopics,
            }) ?? getUnknownAnswer(answerLanguage)
        );
    }

    function getModuleQuestion(
        moduleId: string,
        answerLanguage: Language = language
    ): string {
        const recommendationModule = property.recommendationModules.find(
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

    function getAssistantMenuQuestion(
        menuId: string,
        answerLanguage: Language = language
    ) {
        const menu = property.assistantMenus?.find((item) => item.id === menuId);

        return menu
            ? getLocalizedText(menu.prompt, answerLanguage)
            : labels.recommendationPrompt;
    }

    function getAssistantMenuActions(
        menuId: string,
        answerLanguage: Language = language
    ) {
        const menu = property.assistantMenus?.find((item) => item.id === menuId);

        if (!menu) return undefined;

        return menu.topicIds
            .map((topicId) => {
                const topic = property.assistantTopics.find(
                    (item) => item.id === topicId
                );

                if (!topic) return null;

                return {
                    label: topic.menuLabel
                        ? getLocalizedText(topic.menuLabel, answerLanguage)
                        : topic.title,
                    value: getAssistantTopicValue(topic.id),
                };
            })
            .filter(Boolean) as { label: string; value: string }[];
    }

    function getAssistantTopicActions(topic: {
        actions?: readonly {
            label: { en: string; el: string; tr?: string };
            value: string;
        }[];
    }, answerLanguage: Language = language) {
        return topic.actions?.map((action) => ({
            label: getLocalizedText(action.label, answerLanguage),
            value: action.value,
        }));
    }

    function getRecommendationMenuQuestion(answerLanguage: Language = language) {
        return answerLanguage === "el"
            ? "\u03a4\u03b9 \u03b8\u03ad\u03bb\u03b5\u03c4\u03b5 \u03bd\u03b1 \u03c3\u03b1\u03c2 \u03c0\u03c1\u03bf\u03c4\u03b5\u03af\u03bd\u03bf\u03c5\u03bc\u03b5;"
            : answerLanguage === "tr"
              ? "Size ne konuda öneri sunalım?"
            : "What would you like help choosing?";
    }

    function getRecommendationMenuActions(answerLanguage: Language = language) {
        return property.recommendationModules.map((module) => ({
            label: getLocalizedText(module.title, answerLanguage),
            value: module.id,
        }));
    }

    async function handleSend(customMessage?: string, displayMessage?: string) {
        const userMessage = customMessage ?? chatInput.trim();
        const shownMessage = displayMessage ?? userMessage;

        if (!userMessage) return;

        trackInteraction("assistant_interaction", {
            interactionType: customMessage ? "button" : "typed",
            value: customMessage ? userMessage : "typed-message",
            label: customMessage ? shownMessage : undefined,
            messageLength: userMessage.length,
            activeContext: recommendationContext,
        });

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
            shouldScrollPageRef.current = true;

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
            return;
        }

        if (
            normalizedUserMessage.includes("weather") ||
            normalizedUserMessage.includes("temperature") ||
            normalizedUserMessage.includes("forecast") ||
            normalizedUserMessage.includes("\u03ba\u03b1\u03b9\u03c1\u03bf\u03c2") ||
            normalizedUserMessage.includes("\u03ba\u03b1\u03b9\u03c1\u03bf") ||
            normalizedUserMessage.includes("\u03b8\u03b5\u03c1\u03bc\u03bf\u03ba\u03c1\u03b1\u03c3\u03b9\u03b1")
        ) {
            const answer = await getWeatherAnswer(responseLanguage);

            setMessages((prev) => [
                ...prev,
                { role: "user", text: shownMessage },
                { role: "assistant", text: "__typing__" },
            ]);

            setChatInput("");

            await new Promise((resolve) => setTimeout(resolve, 600));

            shouldScrollPageRef.current = true;

            setMessages((prev) => {
                const updated = [...prev];

                updated[updated.length - 1] = {
                    role: "assistant",
                    text: answer,
                };

                return updated;
            });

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
                    text: getAssistantMenuQuestion(
                        selectedAssistantMenuId,
                        responseLanguage
                    ),
                    actions: getAssistantMenuActions(
                        selectedAssistantMenuId,
                        responseLanguage
                    ),
                },
            ]);

            setChatInput("");
            shouldScrollPageRef.current = true;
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
            shouldScrollPageRef.current = true;
            return;
        }

        const selectedAssistantTopicId = getAssistantTopicId(userMessage);
        const selectedRecommendationModule = findExactRecommendationModule(
            userMessage,
            responseLanguage,
            property.recommendationModules
        );

        if (selectedRecommendationModule) {
            setRecommendationContext(selectedRecommendationModule.id);

            setMessages((prev) => [
                ...prev,
                { role: "user", text: shownMessage },
                {
                    role: "assistant",
                    text: getModuleQuestion(
                        selectedRecommendationModule.id,
                        responseLanguage
                    ),
                    actions: selectedRecommendationModule.categories.map((category) => ({
                        label: getLocalizedText(category.title, responseLanguage),
                        value: category.id,
                    })),
                },
            ]);

            setChatInput("");
            shouldScrollPageRef.current = true;
            return;
        }

        const activeRecommendationModule =
            recommendationContext &&
            !recommendationContext.startsWith("assistant-menu:") &&
            recommendationContext !== RECOMMENDATION_MENU_VALUE
                ? property.recommendationModules.find(
                    (module) => module.id === recommendationContext
                ) ?? null
                : null;
        const selectedActiveCategory = activeRecommendationModule
            ? findRecommendationCategory(
                userMessage,
                responseLanguage,
                property.recommendationModules,
                activeRecommendationModule.id
            )
            : undefined;

        if (selectedActiveCategory) {
            setMessages((prev) => [
                ...prev,
                { role: "user", text: shownMessage },
                { role: "assistant", text: "__typing__" },
            ]);

            setChatInput("");

            await new Promise((resolve) => setTimeout(resolve, 600));

            shouldScrollPageRef.current = true;

            setMessages((prev) => {
                const updated = [...prev];

                updated[updated.length - 1] = {
                    role: "assistant",
                    text: formatRecommendationCategory(
                        selectedActiveCategory,
                        responseLanguage
                    ),
                };

                return updated;
            });

            return;
        }

        const selectedAssistantTopic = selectedAssistantTopicId
            ? property.assistantTopics.find(
                (topic) => topic.id === selectedAssistantTopicId
            )
            : findAssistantTopic({
                question: userMessage,
                language: responseLanguage,
                topics: property.assistantTopics,
            });

        if (selectedAssistantTopic) {
            const answer = getLocalizedText(
                selectedAssistantTopic.answer,
                responseLanguage
            );
            const actions = getAssistantTopicActions(
                selectedAssistantTopic,
                responseLanguage
            );

            setMessages((prev) => [
                ...prev,
                { role: "user", text: shownMessage },
                { role: "assistant", text: "__typing__" },
            ]);

            setChatInput("");

            await new Promise((resolve) => setTimeout(resolve, 600));

            shouldScrollPageRef.current = true;

            setMessages((prev) => {
                const updated = [...prev];

                updated[updated.length - 1] = {
                    role: "assistant",
                    text: answer,
                    actions,
                };

                return updated;
            });

            return;
        }

        const moduleIntent = findRecommendationModule(
            userMessage,
            responseLanguage,
            property.recommendationModules
        );

        if (
            hasLocationOnlyIntent({
                message: userMessage,
                hasRecommendationContext: Boolean(recommendationContext),
                hasModuleIntent: Boolean(moduleIntent),
            })
        ) {
            const answer =
                responseLanguage === "el"
                    ? "\u03a4\u03b9 \u03b8\u03b1 \u03b8\u03ad\u03bb\u03b1\u03c4\u03b5 \u03ba\u03bf\u03bd\u03c4\u03ac \u03c3\u03c4\u03bf \u03be\u03b5\u03bd\u03bf\u03b4\u03bf\u03c7\u03b5\u03af\u03bf;"
                    : responseLanguage === "tr"
                      ? "Otele yakın ne arıyorsunuz?"
                    : "What would you like near the hotel?";

            const actions = property.recommendationModules.map((module) => ({
                label: getLocalizedText(module.title, responseLanguage),
                value: `${module.id} nearby`,
            }));

            shouldScrollPageRef.current = true;

            setMessages((prev) => [
                ...prev,
                { role: "user", text: shownMessage },
                {
                    role: "assistant",
                    text: answer,
                    actions,
                },
            ]);

            setChatInput("");
            return;
        }

        const activeModule =
            recommendationContext?.startsWith("assistant-menu:") ||
            recommendationContext === RECOMMENDATION_MENU_VALUE
                ? null
                : property.recommendationModules.find(
                    (module) => module.id === (recommendationContext ?? moduleIntent?.id)
                ) ?? null;

        const selectedCategory = findRecommendationCategory(
            userMessage,
            responseLanguage,
            property.recommendationModules,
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
            answer = formatRecommendationCategory(
                selectedCategory,
                responseLanguage
            );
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

        shouldScrollPageRef.current = true;

        setMessages((prev) => {
            const updated = [...prev];

            updated[updated.length - 1] = {
                role: "assistant",
                text: answer,
                actions,
            };

            return updated;
        });
    }

    useEffect(() => {
        if (!isPopupOpen || popupKind !== "reception") return;

        setPopupTitle(labels.receptionPopupTitle);
        setPopupText(receptionPopupText);
    }, [
        isPopupOpen,
        labels.receptionPopupTitle,
        popupKind,
        receptionPopupText,
    ]);

    function openInfoPopup(
        title: string,
        answer: string,
        kind: "info" | "reception" = "info"
    ) {
        trackInteraction("popup_open", {
            kind,
            title,
        });
        setPopupKind(kind);
        setPopupTitle(title);
        setPopupText(kind === "reception" ? receptionPopupText : answer);
        setIsPopupOpen(true);
    }

    function renderTextWithLinks(text: string) {
        const phoneRegex = /^(?:\d{3}|\+?\d[\d\s-]{7,})$/;

        return text.split("\n").map((line, lineIndex, lines) => {
            if (line.trim() === "---") {
                return (
                    <hr
                        key={`line-${lineIndex}`}
                        className={isDark ? "my-3 border-violet-200/25" : "my-3 border-violet-200"}
                    />
                );
            }

            const parts = line.split(/(https?:\/\/[^\s]+|\b\d{3}\b|\+?\d[\d\s-]{7,})/g);

            return (
                <span key={`line-${lineIndex}`}>
                    {parts.map((part, partIndex) => {
                        if (part.startsWith("http")) {
                            const isMapLink =
                                part.includes("maps.google.") ||
                                part.includes("google.com/maps") ||
                                part.includes("google.com/maps/dir") ||
                                part.includes("maps.app.goo.gl") ||
                                part.includes("goo.gl/maps");

                            return (
                                <a
                                    key={`${lineIndex}-${partIndex}`}
                                    href={part}
                                    target="_blank"
                                    rel="noreferrer"
                                    onClick={() =>
                                        trackInteraction("link_click", {
                                            linkType: isMapLink ? "maps" : "website",
                                            href: part,
                                        })
                                    }
                                    className={`mt-2 inline-flex items-center rounded-full px-3 py-1.5 text-xs font-bold shadow-sm transition hover:-translate-y-0.5 sm:text-sm ${
                                        isDark
                                            ? "bg-violet-400 text-[#17182b] hover:bg-violet-300"
                                            : "bg-violet-700 text-white hover:bg-violet-800"
                                    }`}
                                >
                                    {isMapLink ? labels.directions : labels.website}
                                </a>
                            );
                        }

                        if (phoneRegex.test(part)) {
                            return (
                                <a
                                    key={`${lineIndex}-${partIndex}`}
                                    href={`tel:${part.replace(/\s/g, "")}`}
                                    onClick={() =>
                                        trackInteraction("link_click", {
                                            linkType: "phone",
                                        })
                                    }
                                    className={isDark
                                        ? "font-bold text-violet-200 underline decoration-violet-300/70 underline-offset-4"
                                        : "font-bold text-violet-700 underline decoration-violet-400/70 underline-offset-4"}
                                >
                                    {part}
                                </a>
                            );
                        }

                        return <span key={`${lineIndex}-${partIndex}`}>{part}</span>;
                    })}
                    {lineIndex < lines.length - 1 ? "\n" : null}
                </span>
            );
        });
    }

    function changeLanguage(nextLanguage: Language) {
        trackInteraction("language_change", {
            previousLanguage: language,
            nextLanguage,
        });
        setLanguage(nextLanguage);
        setRecommendationContext(null);
        setChatInput("");
        setMessages([
            {
                role: "assistant",
                text: getInitialMessage(nextLanguage),
                actions: getMainChips(nextLanguage),
            },
        ]);
    }

    function toggleTheme() {
        trackInteraction("theme_change", {
            nextTheme: isDark ? "light" : "dark",
        });
        setIsDark((prev) => !prev);
    }

    return (
        <main className={`min-h-screen px-4 py-5 ${pageBg}`}>
            <div className="mx-auto max-w-md space-y-5 sm:max-w-lg md:max-w-3xl">
                <PremiumHero
                    property={property}
                    language={language}
                    isDark={isDark}
                    cardBg={cardBg}
                    mutedText={mutedText}
                    labels={labels}
                    changeLanguage={changeLanguage}
                    toggleTheme={toggleTheme}
                />

                <ContactActions
                    property={property}
                    labels={labels}
                    softCardBg={softCardBg}
                    mutedText={mutedText}
                    cardBg={cardBg}
                    onTrack={(action) =>
                        trackInteraction("contact_click", {
                            action,
                        })
                    }
                />

                <button
                    type="button"
                    onClick={scrollToAssistant}
                    className={`w-full rounded-[1.35rem] border px-4 py-3 text-sm font-black shadow-sm transition hover:-translate-y-0.5 ${
                        isDark
                            ? "border-violet-300/20 bg-violet-400/10 text-violet-100 hover:bg-violet-400/15"
                            : "border-violet-200 bg-white text-violet-700 hover:bg-violet-50"
                    }`}
                >
                    {labels.assistantCta}
                </button>

                <QuickInfoGrid
                    quickButtons={quickButtons}
                    labels={labels}
                    mutedText={mutedText}
                    softCardBg={softCardBg}
                    openInfoPopup={openInfoPopup}
                    onTrack={(button) =>
                        trackInteraction("quick_info_click", {
                            key: button.key,
                            label: button.label,
                        })
                    }
                />

                <WeatherNote
                    weather={weather}
                    language={language}
                    isDark={isDark}
                    mutedText={mutedText}
                />

                <div ref={assistantSectionRef}>
                    <AssistantChat
                        labels={labels}
                        messages={messages}
                        chatInput={chatInput}
                        recommendationContext={recommendationContext}
                        isDark={isDark}
                        cardBg={cardBg}
                        backgroundImage={property.branding.background}
                        assistantMarkLogo={property.branding.markLogo}
                        setChatInput={setChatInput}
                        handleSend={handleSend}
                        renderTextWithLinks={renderTextWithLinks}
                        onContactReception={() =>
                            openInfoPopup(
                                labels.receptionPopupTitle,
                                `${labels.telephone}\n${receptionPhoneLines}\n\n${labels.whatsapp}\n+${property.host.whatsapp}`
                            )
                        }
                    />
                </div>

                <div className="space-y-5 pb-2 text-center">
                    <footer className="whitespace-pre-wrap text-sm text-violet-500">
                        {labels.footer}
                    </footer>

                    <button
                        type="button"
                        onClick={() => {
                            trackInteraction("sos_click");
                            openInfoPopup(
                                labels.publicEmergencyTitle,
                                publicEmergencyText
                            );
                        }}
                        className="mx-auto flex min-h-12 min-w-[8rem] items-center justify-center rounded-full border border-red-300 bg-red-600 px-8 py-3 text-sm font-black uppercase tracking-[0.18em] text-white shadow-lg shadow-red-950/25 transition hover:-translate-y-0.5 hover:bg-red-500"
                    >
                        SOS
                    </button>
                </div>

                <div ref={pageBottomRef} className="h-6" />
            </div>

            {isPopupOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 px-4">
                    <div className={`w-full max-w-sm rounded-[1.45rem] p-4 shadow-2xl sm:rounded-3xl sm:p-5 ${cardBg}`}>
                        <div className="mb-4 flex items-center justify-between gap-4">
                            <h3 className="text-lg font-bold">{popupTitle}</h3>

                            <button
                                type="button"
                                aria-label="Close popup"
                                onClick={() => {
                                    setIsPopupOpen(false);
                                    setPopupKind("info");
                                }}
                                className={`flex h-9 w-9 items-center justify-center rounded-full border text-base font-bold leading-none shadow-sm transition hover:-translate-y-0.5 sm:h-10 sm:w-10 sm:text-lg ${
                                    isDark
                                        ? "border-violet-200/20 bg-violet-100 text-violet-950 hover:bg-white"
                                        : "border-violet-200 bg-violet-950 text-white hover:bg-violet-800"
                                }`}
                            >
                                <span className="-mt-0.5 block leading-none">×</span>
                            </button>
                        </div>

                        <div className="whitespace-pre-line text-sm leading-6">
                            {renderTextWithLinks(popupText)}
                        </div>
                    </div>
                </div>
            )}
        </main>
    );
}


