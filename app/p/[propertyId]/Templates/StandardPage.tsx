"use client";

/* The template loads persisted language preferences on mount. */
/* eslint-disable react-hooks/set-state-in-effect */

import type { ClientProperty, Language } from "@/lib/Clients/types";
import {
  getLocalizedText,
  getPreferredBrowserLanguage,
  isSupportedLanguage,
} from "@/lib/Modules/Assistant/matching";
import { useEffect, useMemo, useState } from "react";
import AssistantChat from "./components/AssistantChat";
import QuickInfoGrid from "./components/QuickInfoGrid";
import ContactActions from "./components/ContactActions";
import { usePropertyAssistant } from "./hooks/usePropertyAssistant";
import { getPublicEmergencyText } from "@/lib/Modules/Emergency/publicEmergency";

type DisplayQuickButton = {
  key: string;
  icon: string;
  label: string;
  answer: string;
};

export default function StandardPage({
  property,
}: {
  property: ClientProperty;
}) {
  const [language, setLanguage] = useState<Language>("en");
  const [isDark, setIsDark] = useState(false);
  const [isPopupOpen, setIsPopupOpen] = useState(false);
  const [popupTitle, setPopupTitle] = useState("");
  const [popupText, setPopupText] = useState("");

  const labelsByLanguage = {
    en: {
      badge: "NoReception",
      welcome:
        "Find stay information, contact details, directions, and local recommendations.",
      language: "Language",
      assistant: "Guest Assistant",
      you: "You",
      placeholder: "Ask anything...",
      send: "Send",
      essential: "Essential Information",
      essentialSub: "Quick answers for your stay.",
      call: "Call",
      reception: property.propertyType === "hotel" ? "Reception" : "Host",
      whatsapp: "WhatsApp",
      messageUs: "Message us",
      urgentOnly: "Urgent only",
      repliesAfterReceptionOpens: "Replies after 08:00",
      maps: "Maps",
      findUs: "Find us",
      light: "Light",
      dark: "Dark",
      footer: "Powered by NoReception",
      initial:
        "Hello! How can I help you today?\n\nYou can ask me anything about your stay or the local area.",
      unknown:
        "I don't have that information yet.\n\nI can help with stay information, recommendations, taxi, directions, and contact details.\n\nFor anything else, please contact the host.",
      recommendationPrompt: "What kind of recommendation are you looking for?",
      recommendationLabel: "Recommendations",
      backToMain: "Back to main options",
      backConfirmation: "Back to main options.",
      freeAskHint: "Feel free to ask me anything related to your stay.",
      locationClarification: "What would you like nearby?",
      taxiLabel: "Taxi",
      directions: "Get directions",
      weatherUnavailable:
        "I could not load live weather right now. Please contact the host.",
      publicEmergency: "Public emergency numbers",
      publicEmergencyTitle: "Public emergency",
    },
    el: {
      badge: "NoReception",
      welcome:
        "Βρείτε πληροφορίες διαμονής, στοιχεία επικοινωνίας, οδηγίες και τοπικές προτάσεις.",
      language: "Γλώσσα",
      assistant: "Βοηθός Επισκέπτη",
      you: "Εσείς",
      placeholder: "Ρωτήστε κάτι...",
      send: "Αποστολή",
      essential: "Βασικές Πληροφορίες",
      essentialSub: "Γρήγορες απαντήσεις για τη διαμονή σας.",
      call: "Κλήση",
      reception: property.propertyType === "hotel" ? "Ρεσεψιόν" : "Οικοδεσπότης",
      whatsapp: "WhatsApp",
      messageUs: "Μήνυμα",
      urgentOnly: "Μόνο επείγοντα",
      repliesAfterReceptionOpens: "Απάντηση μετά τις 08:00",
      maps: "Χάρτης",
      findUs: "Βρείτε μας",
      light: "Light",
      dark: "Dark",
      footer: "Powered by NoReception",
      initial:
        "Γεια σας! Πώς μπορώ να βοηθήσω;\n\nΜπορείτε να με ρωτήσετε οτιδήποτε για τη διαμονή σας ή την περιοχή.",
      unknown:
        "Δεν έχω αυτή την πληροφορία ακόμα.\n\nΜπορώ να βοηθήσω με πληροφορίες διαμονής, προτάσεις, ταξί, οδηγίες και στοιχεία επικοινωνίας.",
      recommendationPrompt: "Τι είδους πρόταση ψάχνετε;",
      recommendationLabel: "Προτάσεις",
      backToMain: "Πίσω στις βασικές επιλογές",
      backConfirmation: "Επιστρέψαμε στις βασικές επιλογές.",
      freeAskHint: "Μπορείτε να με ρωτήσετε οτιδήποτε για τη διαμονή σας.",
      locationClarification: "Τι θα θέλατε κοντά σας;",
      taxiLabel: "Ταξί",
      directions: "Οδηγίες στο Google Maps",
      weatherUnavailable:
        "Δεν μπόρεσα να φορτώσω τον καιρό αυτή τη στιγμή. Παρακαλώ επικοινωνήστε με τον οικοδεσπότη.",
      publicEmergency: "Δημόσιοι αριθμοί ανάγκης",
      publicEmergencyTitle: "Έκτακτη ανάγκη",
    },
    tr: {
      badge: "NoReception",
      welcome:
        "Konaklama bilgileri, iletişim, yol tarifi ve yerel önerileri burada bulabilirsiniz.",
      language: "Dil",
      assistant: "Misafir Asistanı",
      you: "Siz",
      placeholder: "Bir şey sorun...",
      send: "Gönder",
      essential: "Temel Bilgiler",
      essentialSub: "Konaklamanız için hızlı cevaplar.",
      call: "Ara",
      reception: property.propertyType === "hotel" ? "Resepsiyon" : "Ev sahibi",
      whatsapp: "WhatsApp",
      messageUs: "Mesaj gönder",
      urgentOnly: "Yalnızca acil",
      repliesAfterReceptionOpens: "Yanıtlar 08:00'den sonra",
      maps: "Harita",
      findUs: "Bizi bulun",
      light: "Açık",
      dark: "Koyu",
      footer: "NoReception tarafından desteklenir",
      initial:
        "Merhaba! Bugün size nasıl yardımcı olabilirim?\n\nKonaklamanız veya bölge hakkında bana her şeyi sorabilirsiniz.",
      unknown:
        "Bu bilgi henüz bende yok.\n\nKonaklama bilgileri, öneriler, taksi, yol tarifleri ve iletişim bilgileri konusunda yardımcı olabilirim.\n\nBaşka bir konu için lütfen ev sahibiyle iletişime geçin.",
      recommendationPrompt: "Ne tür bir öneri arıyorsunuz?",
      recommendationLabel: "Öneriler",
      backToMain: "Ana seçeneklere dön",
      backConfirmation: "Ana seçeneklere döndük.",
      freeAskHint: "Konaklamanızla ilgili istediğiniz her şeyi sorabilirsiniz.",
      locationClarification: "Yakınlarda ne arıyorsunuz?",
      taxiLabel: "Taksi",
      directions: "Yol tarifi al",
      weatherUnavailable:
        "Canlı hava durumunu şu anda yükleyemedim. Lütfen ev sahibiyle iletişime geçin.",
      publicEmergency: "Resmi acil numaralar",
      publicEmergencyTitle: "Acil durum",
    },
  };
  const labels = labelsByLanguage[language];

  const pageBg = isDark
    ? "bg-slate-950 text-slate-100"
    : "bg-gradient-to-b from-indigo-50 via-white to-slate-100 text-slate-950";

  const cardBg = isDark
    ? "bg-slate-900 text-slate-100"
    : "bg-white text-slate-950";

  const softCardBg = isDark
    ? "border-slate-700 bg-slate-800 text-slate-100"
    : "border-slate-200 bg-white text-slate-950";

  const mutedText = isDark ? "text-slate-300" : "text-slate-600";
  const publicEmergencyText = getPublicEmergencyText(property, language);

  const quickButtons = useMemo<DisplayQuickButton[]>(
    () =>
      property.quickButtons.map((button) => ({
        key: button.key,
        icon: button.icon,
        label: getLocalizedText(button.label, language),
        answer: getLocalizedText(button.answer, language),
      })),
    [property.quickButtons, language]
  );

  const {
    messages,
    chatInput,
    recommendationContext,
    setChatInput,
    setRecommendationContext,
    handleSend,
  } = usePropertyAssistant({
    property,
    language,
    initialMessage: labels.initial,
    labels,
  });

  useEffect(() => {
    document.title = `${property.name} | NoReception`;
  }, [property.name]);

  useEffect(() => {
    const savedLanguage = localStorage.getItem(`${property.id}-language`);
    const preferredLanguage = isSupportedLanguage(savedLanguage)
      ? savedLanguage
      : getPreferredBrowserLanguage("en");

    setLanguage(preferredLanguage);
  }, [property.id]);

  useEffect(() => {
    localStorage.setItem(`${property.id}-language`, language);
  }, [property.id, language]);

  function changeLanguage(nextLanguage: Language) {
    setLanguage(nextLanguage);
    setChatInput("");
    setRecommendationContext(null);
  }

  function openInfoPopup(title: string, answer: string) {
    setPopupTitle(title);
    setPopupText(answer);
    setIsPopupOpen(true);
  }

  function renderTextWithLinks(text: string) {
    const phoneRegex = /^(?:\d{3}|\+?\d[\d\s-]{7,})$/;

    return text.split("\n").map((line, lineIndex, lines) => {
      if (line.trim() === "---") {
        return (
          <hr
            key={`line-${lineIndex}`}
            className={isDark ? "my-3 border-white/20" : "my-3 border-slate-200"}
          />
        );
      }

      const parts = line.split(/(https?:\/\/[^\s]+|\b\d{3}\b|\+?\d[\d\s-]{7,})/g);

      return (
        <span key={`line-${lineIndex}`}>
          {parts.map((part, partIndex) => {
            if (part.startsWith("http")) {
              return (
                <a
                  key={`${lineIndex}-${partIndex}`}
                  href={part}
                  target="_blank"
                  rel="noreferrer"
                  className="mt-2 block font-bold text-indigo-600 underline"
                >
                  {labels.directions}
                </a>
              );
            }

            if (phoneRegex.test(part)) {
              return (
                <a
                  key={`${lineIndex}-${partIndex}`}
                  href={`tel:${part.replace(/\s/g, "")}`}
                  className="mt-2 block font-bold text-indigo-600 underline"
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

  return (
    <main className={`min-h-screen px-4 py-5 ${pageBg}`}>
      <div className="mx-auto max-w-md space-y-5 sm:max-w-lg md:max-w-3xl">
        <header className={`rounded-[1.45rem] p-4 shadow-lg sm:rounded-3xl sm:p-5 ${cardBg}`}>
          <div className="flex items-start justify-between gap-3 sm:gap-4">
            <div className="min-w-0">
              <p className="mb-2 text-xs font-bold uppercase tracking-[0.22em] text-indigo-600">
                {labels.badge}
              </p>

              <h1 className="text-2xl font-bold leading-tight sm:text-3xl">
                {property.name}
              </h1>

              <p className={`mt-2 text-sm leading-6 sm:mt-3 ${mutedText}`}>
                {labels.welcome}
              </p>
            </div>

            <div className="flex shrink-0 flex-col gap-1.5 sm:gap-2">
              <button
                type="button"
                onClick={() =>
                  openInfoPopup(labels.publicEmergencyTitle, publicEmergencyText)
                }
                className="rounded-full border border-red-200 bg-red-600 px-3 py-1.5 text-xs font-black text-white shadow-sm sm:py-2"
              >
                SOS
                <span className="sr-only"> {labels.publicEmergency}</span>
              </button>

              <select
                value={language}
                onChange={(event) => changeLanguage(event.target.value as Language)}
                className="rounded-full border border-indigo-100 bg-white px-3 py-1.5 text-xs font-bold text-indigo-700 shadow-sm outline-none sm:py-2"
              >
                <option value="en">EN</option>
                <option value="el">EL</option>
                <option value="tr">TR</option>
              </select>

              <button
                onClick={() => setIsDark((prev) => !prev)}
                className="rounded-full border border-indigo-100 bg-white px-3 py-1.5 text-xs font-bold text-indigo-700 shadow-sm sm:py-2"
              >
                {isDark ? labels.light : labels.dark}
              </button>
            </div>
          </div>
        </header>

        <ContactActions
          property={property}
          labels={labels}
          softCardBg={softCardBg}
          mutedText={mutedText}
          cardBg={cardBg}
        />

        <QuickInfoGrid
          quickButtons={quickButtons}
          labels={labels}
          mutedText={mutedText}
          softCardBg={softCardBg}
          openInfoPopup={openInfoPopup}
        />

        <AssistantChat
          labels={labels}
          messages={messages}
          chatInput={chatInput}
          recommendationContext={recommendationContext}
          isDark={isDark}
          cardBg={cardBg}
          setChatInput={setChatInput}
          handleSend={handleSend}
          renderTextWithLinks={renderTextWithLinks}
        />

        <footer className={`pb-4 text-center text-sm ${mutedText}`}>
          {labels.footer}
        </footer>
      </div>

      {isPopupOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 px-4">
          <div className={`w-full max-w-sm rounded-[1.45rem] p-4 shadow-2xl sm:rounded-3xl sm:p-5 ${cardBg}`}>
            <div className="mb-4 flex items-center justify-between gap-4">
              <h3 className="text-lg font-bold">{popupTitle}</h3>

              <button
                onClick={() => setIsPopupOpen(false)}
                className="flex h-9 w-9 items-center justify-center rounded-full bg-indigo-100 text-sm font-bold leading-none text-indigo-900"
              >
                X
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
