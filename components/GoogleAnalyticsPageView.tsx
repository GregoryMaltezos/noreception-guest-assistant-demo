"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";
import { clients } from "@/lib/clients";

declare global {
  interface Window {
    gtag?: (...args: unknown[]) => void;
  }
}

function getPropertyIdFromPathname(pathname: string) {
  const parts = pathname.split("/").filter(Boolean);
  const propertyRouteIndex = parts.indexOf("p");

  if (propertyRouteIndex === -1) return null;

  return parts[propertyRouteIndex + 1] ?? null;
}

export default function GoogleAnalyticsPageView() {
  const pathname = usePathname();
  const GA_ID = process.env.NEXT_PUBLIC_GA_ID;

  useEffect(() => {
    if (!GA_ID || process.env.NODE_ENV !== "production") return;

    const propertyId = getPropertyIdFromPathname(pathname);
    const property = propertyId
      ? clients[propertyId as keyof typeof clients]
      : undefined;

    const pageTitle = property
      ? `${property.name} | NoReception`
      : "NoReception";

    document.title = pageTitle;

    let retryCount = 0;
    let retryTimeout: ReturnType<typeof setTimeout> | undefined;

    const sendPageView = () => {
      if (!window.gtag) {
        retryCount += 1;

        if (retryCount <= 10) {
          retryTimeout = setTimeout(sendPageView, 300);
        }

        return;
      }

      window.gtag("event", "page_view", {
        send_to: GA_ID,
        page_path: pathname,
        page_location: window.location.href,
        page_title: pageTitle,
        property_id: propertyId ?? "unknown",
        browser_language: window.navigator.language,
        browser_languages: window.navigator.languages?.join(",") ?? "",
        selected_language: propertyId
          ? window.localStorage.getItem(`${propertyId}-language`) ?? ""
          : "",
        transport_type: "beacon",
      });
    };

    sendPageView();

    return () => {
      if (retryTimeout) clearTimeout(retryTimeout);
    };
  }, [GA_ID, pathname]);

  return null;
}
