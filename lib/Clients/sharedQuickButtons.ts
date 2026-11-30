type LanguageText = {
  en: string;
  el: string;
};

export function createStayQuickButtons(data: {
  wifi: {
    ssid: string;
    password: string;
  };
  checkIn: string;
  checkOut: string;
  taxiText?: LanguageText;
}) {
  return [
    {
      key: "wifi",
      icon: "📶",
      label: {
        en: "WiFi",
        el: "WiFi",
      },
      answer: {
        en: `Network: ${data.wifi.ssid}
Password: ${data.wifi.password}`,
        el: `Δίκτυο: ${data.wifi.ssid}
Κωδικός: ${data.wifi.password}`,
      },
    },
    {
      key: "checkin",
      icon: "🔑",
      label: {
        en: "Check-in",
        el: "Check-in",
      },
      answer: {
        en: `Check-in starts at ${data.checkIn}. Please follow the host's instructions.`,
        el: `Το check-in ξεκινά στις ${data.checkIn}. Παρακαλώ ακολουθήστε τις οδηγίες του οικοδεσπότη.`,
      },
    },
    {
      key: "checkout",
      icon: "🕚",
      label: {
        en: "Checkout",
        el: "Checkout",
      },
      answer: {
        en: `Checkout is at ${data.checkOut}.`,
        el: `Το checkout γίνεται στις ${data.checkOut}.`,
      },
    },
    {
      key: "taxi",
      icon: "🚕",
      label: {
        en: "Taxi",
        el: "Ταξί",
      },
      answer:
        data.taxiText ?? {
          en: "You can use Free Now, Uber where available, or contact the host for taxi help.",
          el: "Μπορείτε να χρησιμοποιήσετε Free Now, Uber όπου είναι διαθέσιμο, ή να επικοινωνήσετε με τον οικοδεσπότη για βοήθεια με ταξί.",
        },
    },
  ] as const;
}