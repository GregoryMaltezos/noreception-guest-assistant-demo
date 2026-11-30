import { NextResponse } from "next/server";

export const runtime = "nodejs";

type IncomingAnalyticsEvent = {
  eventName?: string;
  propertyId?: string;
  selectedLanguage?: string;
  deviceId?: string;
  sessionId?: string;
  path?: string;
  url?: string;
  title?: string;
  browserLanguage?: string;
  browserLanguages?: string;
  screenWidth?: number;
  screenHeight?: number;
  viewportWidth?: number;
  viewportHeight?: number;
  scrollDepthPercent?: number;
  occurredAt?: string;
  data?: Record<string, string | number | boolean | null | undefined>;
};

function pickHeader(request: Request, name: string) {
  return request.headers.get(name) ?? undefined;
}

function cleanText(value: unknown, maxLength = 500) {
  if (typeof value !== "string") return undefined;
  return value.slice(0, maxLength);
}

function cleanNumber(value: unknown) {
  return typeof value === "number" && Number.isFinite(value) ? value : undefined;
}

function cleanData(data: IncomingAnalyticsEvent["data"]) {
  if (!data) return {};

  return Object.fromEntries(
    Object.entries(data).map(([key, value]) => [
      key,
      typeof value === "string" ? value.slice(0, 500) : value,
    ])
  );
}

export async function POST(request: Request) {
  let event: IncomingAnalyticsEvent;

  try {
    event = await request.json();
  } catch {
    return NextResponse.json({ ok: false }, { status: 400 });
  }

  if (!event.eventName) {
    return NextResponse.json({ ok: false }, { status: 400 });
  }

  const record = {
    receivedAt: new Date().toISOString(),
    eventName: cleanText(event.eventName, 80),
    propertyId: cleanText(event.propertyId, 120),
    selectedLanguage: cleanText(event.selectedLanguage, 20),
    deviceId: cleanText(event.deviceId, 120),
    sessionId: cleanText(event.sessionId, 120),
    path: cleanText(event.path, 300),
    url: cleanText(event.url, 800),
    title: cleanText(event.title, 200),
    browserLanguage: cleanText(event.browserLanguage, 80),
    browserLanguages: cleanText(event.browserLanguages, 200),
    screenWidth: cleanNumber(event.screenWidth),
    screenHeight: cleanNumber(event.screenHeight),
    viewportWidth: cleanNumber(event.viewportWidth),
    viewportHeight: cleanNumber(event.viewportHeight),
    scrollDepthPercent: cleanNumber(event.scrollDepthPercent),
    occurredAt: cleanText(event.occurredAt, 80),
    data: cleanData(event.data),
    geo: {
      country: pickHeader(request, "x-vercel-ip-country"),
      region: pickHeader(request, "x-vercel-ip-country-region"),
      city: pickHeader(request, "x-vercel-ip-city"),
    },
    userAgent: cleanText(pickHeader(request, "user-agent"), 500),
    referrer: cleanText(pickHeader(request, "referer"), 800),
  };

  console.info("[internal-analytics]", JSON.stringify(record));

  if (process.env.INTERNAL_ANALYTICS_WEBHOOK_URL) {
    try {
      await fetch(process.env.INTERNAL_ANALYTICS_WEBHOOK_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(record),
      });
    } catch (error) {
      console.error("[internal-analytics-webhook-error]", error);
    }
  }

  return NextResponse.json({ ok: true });
}

export async function GET() {
  return NextResponse.json({
    ok: true,
    message:
      "Internal analytics endpoint is active. Events are written to server logs.",
  });
}
