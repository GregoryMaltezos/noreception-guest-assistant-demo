"use client";

/* Reception status is synchronized from the property schedule. */
/* eslint-disable react-hooks/set-state-in-effect */

import { useEffect, useState } from "react";
import type { ClientProperty } from "@/lib/Clients/types";

function getMinutesFromTime(time: string) {
  const [hours = "0", minutes = "0"] = time.split(":");
  return Number(hours) * 60 + Number(minutes);
}

function getCurrentMinutes(timezone?: string) {
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone: timezone,
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  }).formatToParts(new Date());

  const hours = Number(parts.find((part) => part.type === "hour")?.value ?? 0);
  const minutes = Number(
    parts.find((part) => part.type === "minute")?.value ?? 0
  );

  return hours * 60 + minutes;
}

function isWithinHours(
  nowMinutes: number,
  startTime: string,
  endTime: string
) {
  const start = getMinutesFromTime(startTime);
  const rawEnd = getMinutesFromTime(endTime);
  const end = rawEnd === 0 ? 24 * 60 : rawEnd;

  if (start < end) {
    return nowMinutes >= start && nowMinutes < end;
  }

  return nowMinutes >= start || nowMinutes < rawEnd;
}

export function getReceptionHoursText(property: ClientProperty) {
  const receptionHours = property.host.receptionHours;
  if (!receptionHours) return null;

  return `${receptionHours.start}-${receptionHours.end}`;
}

export function useReceptionContact(property: ClientProperty) {
  const [isReceptionOpen, setIsReceptionOpen] = useState<boolean | null>(null);
  const receptionHours = property.host.receptionHours;

  useEffect(() => {
    if (!receptionHours) {
      setIsReceptionOpen(true);
      return;
    }

    const updateReceptionStatus = () => {
      const nowMinutes = getCurrentMinutes(receptionHours.timezone);
      setIsReceptionOpen(
        isWithinHours(nowMinutes, receptionHours.start, receptionHours.end)
      );
    };

    updateReceptionStatus();
    const interval = window.setInterval(updateReceptionStatus, 60_000);

    return () => window.clearInterval(interval);
  }, [receptionHours]);

  const receptionIsClosed = isReceptionOpen === false;

  return {
    isReceptionOpen,
    receptionIsClosed,
    receptionHoursText: getReceptionHoursText(property),
    callPhone:
      receptionIsClosed && property.host.urgentPhone
        ? property.host.urgentPhone
        : property.host.phone,
    whatsappNumber:
      receptionIsClosed && property.host.urgentWhatsapp
        ? property.host.urgentWhatsapp
        : property.host.whatsapp,
  };
}
