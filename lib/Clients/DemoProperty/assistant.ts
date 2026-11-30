export const templateAssistantTopics = [
  {
    id: "wifi",
    title: "WiFi",
    keywords: ["wifi", "internet", "password", "network"],
    negativeKeywords: [],
    answer: {
      en: "Network: DemoNetwork\nPassword: DemoPassword",
      el: "Δίκτυο: DemoNetwork\nΚωδικός: DemoPassword",
    },
  },
  {
    id: "checkin",
    title: "Check-in",
    keywords: ["checkin", "check in", "arrival", "arrive", "key"],
    negativeKeywords: [],
    answer: {
      en: "Check-in starts at 15:00. Please follow the hotel's instructions.",
      el: "Check-in starts at 15:00. Please follow the hotel's instructions.",
    },
  },
  {
    id: "checkout",
    title: "Checkout",
    keywords: ["checkout", "check out", "departure", "leave"],
    negativeKeywords: [],
    answer: {
      en: "Checkout is at 11:00.",
      el: "Checkout is at 11:00.",
    },
  },
  {
    id: "taxi",
    title: "Taxi",
    keywords: ["taxi", "transfer", "transport", "airport", "port"],
    negativeKeywords: [],
    answer: {
      en: "Reception can help arrange a taxi or transfer.",
      el: "Reception can help arrange a taxi or transfer.",
    },
  },
  {
    id: "emergency",
    title: "Emergency",
    keywords: ["emergency", "help", "hospital", "police", "ambulance", "112"],
    negativeKeywords: [],
    answer: {
      en: "Emergency number in Greece: 112.\nFor hotel assistance, contact reception.",
      el: "Emergency number in Greece: 112.\nFor hotel assistance, contact reception.",
    },
  },
] as const;
