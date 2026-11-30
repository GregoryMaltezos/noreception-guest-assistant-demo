"use client";

export type InternalAnalyticsEventName =
  | "page_view"
  | "heartbeat"
  | "page_leave"
  | "contact_click"
  | "quick_info_click"
  | "assistant_shortcut_click"
  | "assistant_interaction"
  | "language_change"
  | "theme_change"
  | "popup_open"
  | "link_click"
  | "sos_click";

type AnalyticsValue = string | number | boolean | null | undefined;

export type InternalAnalyticsData = Record<string, AnalyticsValue>;

export type InternalAnalyticsPayload = {
  eventName: InternalAnalyticsEventName;
  propertyId?: string;
  selectedLanguage?: string;
  data?: InternalAnalyticsData;
};

const DEVICE_ID_KEY = "noreception-device-id";
const SESSION_ID_KEY = "noreception-session-id";

function createId(prefix: string) {
  const randomId =
    typeof crypto !== "undefined" && "randomUUID" in crypto
      ? crypto.randomUUID()
      : `${Date.now()}-${Math.random().toString(36).slice(2)}`;

  return `${prefix}-${randomId}`;
}

function getStorageValue(key: string, fallbackPrefix: string) {
  try {
    const existing = localStorage.getItem(key);
    if (existing) return existing;

    const next = createId(fallbackPrefix);
    localStorage.setItem(key, next);
    return next;
  } catch {
    return createId(fallbackPrefix);
  }
}

function getSessionId(pathname: string) {
  const key = `${SESSION_ID_KEY}:${pathname}`;
  return getStorageValue(key, "session");
}

function getScrollDepthPercent() {
  const scrollTop = window.scrollY || document.documentElement.scrollTop;
  const scrollableHeight =
    document.documentElement.scrollHeight - window.innerHeight;

  if (scrollableHeight <= 0) return 100;

  return Math.min(100, Math.round((scrollTop / scrollableHeight) * 100));
}

function buildPayload({
  eventName,
  propertyId,
  selectedLanguage,
  data,
}: InternalAnalyticsPayload) {
  const pathname = window.location.pathname;

  return {
    eventName,
    propertyId,
    selectedLanguage,
    deviceId: getStorageValue(DEVICE_ID_KEY, "device"),
    sessionId: getSessionId(pathname),
    path: pathname,
    url: window.location.href,
    title: document.title,
    browserLanguage: navigator.language,
    browserLanguages: navigator.languages?.join(","),
    screenWidth: window.screen.width,
    screenHeight: window.screen.height,
    viewportWidth: window.innerWidth,
    viewportHeight: window.innerHeight,
    scrollDepthPercent: getScrollDepthPercent(),
    occurredAt: new Date().toISOString(),
    data: data ?? {},
  };
}

export function trackInternalAnalytics(payload: InternalAnalyticsPayload) {
  if (typeof window === "undefined") return;

  const body = JSON.stringify(buildPayload(payload));

  fetch("/api/internal-analytics", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body,
    keepalive: true,
  }).catch(() => {});
}

export function beaconInternalAnalytics(payload: InternalAnalyticsPayload) {
  if (typeof window === "undefined") return;

  const body = JSON.stringify(buildPayload(payload));

  if (navigator.sendBeacon) {
    const sent = navigator.sendBeacon(
      "/api/internal-analytics",
      new Blob([body], { type: "application/json" })
    );

    if (sent) return;
  }

  fetch("/api/internal-analytics", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body,
    keepalive: true,
  }).catch(() => {});
}
