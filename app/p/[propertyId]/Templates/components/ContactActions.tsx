"use client";

import type { ClientProperty } from "@/lib/Clients/types";
import { useReceptionContact } from "./useReceptionContact";

type ContactLabels = {
  call: string;
  reception: string;
  whatsapp: string;
  messageUs: string;
  urgentOnly: string;
  repliesAfterReceptionOpens: string;
  maps: string;
  findUs: string;
};

function PhoneIcon({ isLight }: { isLight: boolean }) {
  const iconClassName = `h-6 w-6 ${
    isLight ? "text-violet-700" : "text-cyan-200"
  }`;

  return (
    <svg
      viewBox="0 0 24 24"
      className={iconClassName}
      fill="none"
      stroke="currentColor"
      strokeWidth="2.2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M7.2 5.5 9 4.6a1.3 1.3 0 0 1 1.7.5l1 1.8a1.3 1.3 0 0 1-.3 1.6l-.9.8a9.7 9.7 0 0 0 4.2 4.2l.8-.9a1.3 1.3 0 0 1 1.6-.3l1.8 1a1.3 1.3 0 0 1 .5 1.7l-.9 1.8c-.4.8-1.3 1.2-2.2 1.1A12.7 12.7 0 0 1 6.1 7.7c-.1-.9.3-1.8 1.1-2.2Z" />
      <path d="M16.5 5.5a4 4 0 0 1 2 2" />
    </svg>
  );
}

function ContactIcon({
  type,
  isLight,
}: {
  type: "call" | "whatsapp" | "maps";
  isLight: boolean;
}) {
  const iconClassName = `mx-auto h-6 w-6 ${
    isLight ? "text-violet-700" : "text-cyan-200"
  }`;
  const sharedProps = {
    fill: "none",
    stroke: "currentColor",
    strokeWidth: "1.9",
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
    "aria-hidden": true,
  };

  if (type === "call") {
    return <PhoneIcon isLight={isLight} />;
  }

  if (type === "whatsapp") {
    return (
      <svg
        viewBox="0 0 24 24"
        className={iconClassName}
        fill="currentColor"
        aria-hidden="true"
      >
        <path d="M12.1 3.2a8.4 8.4 0 0 0-7.2 12.8l-1 4 4.1-1a8.4 8.4 0 1 0 4.1-15.8Zm0 1.7a6.7 6.7 0 1 1-3.4 12.5l-.6-.3-1.8.5.5-1.7-.4-.6a6.7 6.7 0 0 1 5.7-10.4Z" />
        <path d="M9.5 8.3c.3-.3.8-.2 1 .2l.5 1c.2.3.1.7-.2.9l-.4.4c.5 1 1.3 1.8 2.4 2.4l.4-.4c.3-.3.6-.3.9-.2l1 .5c.4.2.5.7.2 1-.6.6-1.5.8-2.5.4a7.1 7.1 0 0 1-3.8-3.8c-.3-.9-.1-1.8.5-2.4Z" />
      </svg>
    );
  }

  return (
    <svg viewBox="0 0 24 24" className={iconClassName} {...sharedProps}>
      <path d="M12 21s6.5-6.5 6.5-11A6.5 6.5 0 0 0 5.5 10c0 4.5 6.5 11 6.5 11Z" />
      <circle cx="12" cy="10" r="2.2" />
    </svg>
  );
}

export default function ContactActions({
  property,
  labels,
  softCardBg,
  mutedText,
  cardBg,
  onTrack,
}: {
  property: ClientProperty;
  labels: ContactLabels;
  softCardBg: string;
  mutedText: string;
  cardBg: string;
  onTrack?: (action: "call" | "whatsapp" | "maps") => void;
}) {
  const { receptionIsClosed, callPhone, whatsappNumber } =
    useReceptionContact(property);
  const callSubtitle = receptionIsClosed
    ? labels.urgentOnly
    : labels.reception;
  const whatsappSubtitle = receptionIsClosed
    ? labels.repliesAfterReceptionOpens
    : labels.messageUs;
  const isLightCard = softCardBg.includes("bg-white");
  const actionClassName = `flex min-h-[74px] flex-col items-center justify-center gap-0.5 rounded-[1.1rem] border px-2 py-2 text-center text-xs font-bold leading-tight shadow-sm transition active:scale-[0.98] sm:min-h-[86px] sm:rounded-2xl sm:py-3 ${softCardBg}`;

  return (
    <section
      className={`rounded-[1.35rem] p-2.5 shadow-lg sm:rounded-[1.7rem] sm:p-3 ${cardBg}`}
    >
      <div className="grid grid-cols-3 gap-2">
        <a
          href={`tel:${callPhone}`}
          className={actionClassName}
          onClick={() => onTrack?.("call")}
        >
          <span className="flex h-7 w-8 items-center justify-center">
            <ContactIcon type="call" isLight={isLightCard} />
          </span>
          <span className="leading-none">{labels.call}</span>
          <div className={`text-[10px] font-medium ${mutedText}`}>
            {callSubtitle}
          </div>
        </a>

        <a
          href={`https://wa.me/${whatsappNumber}`}
          target="_blank"
          rel="noreferrer"
          className={actionClassName}
          onClick={() => onTrack?.("whatsapp")}
        >
          <span className="flex h-7 w-8 items-center justify-center">
            <ContactIcon type="whatsapp" isLight={isLightCard} />
          </span>
          <span className="leading-none">{labels.whatsapp}</span>
          <div className={`text-[10px] font-medium ${mutedText}`}>
            {whatsappSubtitle}
          </div>
        </a>

        <a
          href={property.mapsUrl}
          target="_blank"
          rel="noreferrer"
          className={actionClassName}
          onClick={() => onTrack?.("maps")}
        >
          <span className="flex h-7 w-8 items-center justify-center">
            <ContactIcon type="maps" isLight={isLightCard} />
          </span>
          <span className="leading-none">{labels.maps}</span>
          <div className={`text-[10px] font-medium ${mutedText}`}>
            {labels.findUs}
          </div>
        </a>
      </div>
    </section>
  );
}
