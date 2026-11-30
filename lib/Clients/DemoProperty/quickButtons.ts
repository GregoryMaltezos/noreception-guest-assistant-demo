import { createStayQuickButtons } from "@/lib/Clients/sharedQuickButtons";

export const templateQuickButtons = createStayQuickButtons({
  wifi: {
    ssid: "DemoNetwork",
    password: "DemoPassword", // pragma: allowlist secret (synthetic demo value)
  },
  checkIn: "15:00",
  checkOut: "11:00",
  taxiText: {
    en: "Reception can help arrange a taxi or transfer.",
    el: "Reception can help arrange a taxi or transfer.",
  },
});
