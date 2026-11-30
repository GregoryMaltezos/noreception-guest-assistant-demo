"use client";

/* Visit timing intentionally begins at component mount. */
/* eslint-disable react-hooks/purity */

import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";
import {
  beaconInternalAnalytics,
  trackInternalAnalytics,
} from "@/lib/Modules/Analytics/client";

function getPropertyIdFromPath(pathname: string) {
  const match = pathname.match(/^\/p\/([^/]+)/);
  return match?.[1];
}

export default function InternalAnalyticsTracker() {
  const pathname = usePathname();
  const visitStartedAtRef = useRef(Date.now());
  const maxScrollDepthRef = useRef(0);

  useEffect(() => {
    visitStartedAtRef.current = Date.now();
    maxScrollDepthRef.current = 0;

    const propertyId = getPropertyIdFromPath(pathname);

    function getDurationSeconds() {
      return Math.round((Date.now() - visitStartedAtRef.current) / 1000);
    }

    function updateMaxScrollDepth() {
      const scrollTop = window.scrollY || document.documentElement.scrollTop;
      const scrollableHeight =
        document.documentElement.scrollHeight - window.innerHeight;
      const scrollDepth =
        scrollableHeight <= 0
          ? 100
          : Math.min(100, Math.round((scrollTop / scrollableHeight) * 100));

      maxScrollDepthRef.current = Math.max(maxScrollDepthRef.current, scrollDepth);
    }

    function trackVisitEvent(eventName: "page_view" | "heartbeat") {
      updateMaxScrollDepth();

      trackInternalAnalytics({
        eventName,
        propertyId,
        data: {
          durationSeconds: getDurationSeconds(),
          maxScrollDepthPercent: maxScrollDepthRef.current,
        },
      });
    }

    function trackLeaveEvent() {
      updateMaxScrollDepth();

      beaconInternalAnalytics({
        eventName: "page_leave",
        propertyId,
        data: {
          durationSeconds: getDurationSeconds(),
          maxScrollDepthPercent: maxScrollDepthRef.current,
        },
      });
    }

    trackVisitEvent("page_view");

    const heartbeat = window.setInterval(() => {
      trackVisitEvent("heartbeat");
    }, 15000);

    window.addEventListener("scroll", updateMaxScrollDepth, { passive: true });
    window.addEventListener("pagehide", trackLeaveEvent);

    return () => {
      window.clearInterval(heartbeat);
      window.removeEventListener("scroll", updateMaxScrollDepth);
      window.removeEventListener("pagehide", trackLeaveEvent);
      trackLeaveEvent();
    };
  }, [pathname]);

  return null;
}
