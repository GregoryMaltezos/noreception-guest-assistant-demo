import type { ClientProperty, EmergencyLine, Language } from "@/lib/Clients/types";
import { getLocalizedText } from "@/lib/Modules/Assistant/matching";

const defaultGreekEmergencyLines: readonly EmergencyLine[] = [
  {
    phone: "112",
    label: {
      en: "General emergency",
      el: "Γενική έκτακτη ανάγκη",
      tr: "Genel acil durum",
    },
  },
  {
    phone: "166",
    label: {
      en: "Ambulance",
      el: "Ασθενοφόρο / ΕΚΑΒ",
      tr: "Ambulans",
    },
  },
  {
    phone: "100",
    label: {
      en: "Police",
      el: "Αστυνομία",
      tr: "Polis",
    },
  },
  {
    phone: "199",
    label: {
      en: "Fire service",
      el: "Πυροσβεστική",
      tr: "İtfaiye",
    },
  },
  {
    phone: "108",
    label: {
      en: "Coast Guard",
      el: "Λιμενικό",
      tr: "Sahil Güvenlik",
    },
  },
];

const headings = {
  en: {
    national: "For life-threatening emergencies in Greece:",
    local: "Local emergency contacts:",
  },
  el: {
    national: "Για άμεσο κίνδυνο στην Ελλάδα:",
    local: "Τοπικές επείγουσες επαφές:",
  },
  tr: {
    national: "Yunanistan'da hayati acil durumlar için:",
    local: "Yerel acil durum iletişimleri:",
  },
} satisfies Record<Language, { national: string; local: string }>;

function formatLines(lines: readonly EmergencyLine[], language: Language) {
  return lines
    .map((line) =>
      [
        `${line.phone} - ${getLocalizedText(line.label, language)}`,
        line.mapsUrl,
      ]
        .filter(Boolean)
        .join("\n")
    )
    .join("\n");
}

export function getPublicEmergencyText(
  property: ClientProperty,
  language: Language
) {
  const nationalLines = property.emergency?.lines ?? defaultGreekEmergencyLines;
  const localLines = property.emergency?.localLines ?? [];
  const text = headings[language] ?? headings.en;

  return [
    text.national,
    formatLines(nationalLines, language),
    localLines.length > 0
      ? `---\n${text.local}\n${formatLines(localLines, language)}`
      : null,
  ]
    .filter(Boolean)
    .join("\n");
}
