import type { ReactNode } from "react";

type DisplayQuickButton = {
  key: string;
  icon: string;
  label: string;
  answer: string;
};

type QuickInfoLabels = {
  essential: string;
  essentialSub: string;
};

function IconFrame({
  children,
  iconClassName,
}: {
  children: ReactNode;
  iconClassName: string;
}) {
  return (
    <svg
      viewBox="0 0 24 24"
      className={`h-7 w-7 ${iconClassName}`}
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {children}
    </svg>
  );
}

function PhoneIcon({ isLight }: { isLight: boolean }) {
  const iconClassName = isLight ? "text-violet-700" : "text-cyan-200";

  return (
    <IconFrame iconClassName={iconClassName}>
      <path d="M7.2 5.5 9 4.6a1.3 1.3 0 0 1 1.7.5l1 1.8a1.3 1.3 0 0 1-.3 1.6l-.9.8a9.7 9.7 0 0 0 4.2 4.2l.8-.9a1.3 1.3 0 0 1 1.6-.3l1.8 1a1.3 1.3 0 0 1 .5 1.7l-.9 1.8c-.4.8-1.3 1.2-2.2 1.1A12.7 12.7 0 0 1 6.1 7.7c-.1-.9.3-1.8 1.1-2.2Z" />
      <path d="M16.5 5.5a4 4 0 0 1 2 2" />
      <path d="M17.8 2.8a7.2 7.2 0 0 1 3.4 3.4" />
    </IconFrame>
  );
}

function QuickIcon({
  iconKey,
  isLight,
}: {
  iconKey: string;
  isLight: boolean;
}) {
  const iconClassName = isLight ? "text-violet-700" : "text-cyan-200";

  if (iconKey === "wifi") {
    return (
      <IconFrame iconClassName={iconClassName}>
        <path d="M5 9.5a11 11 0 0 1 14 0" />
        <path d="M8.5 13a5.5 5.5 0 0 1 7 0" />
        <path d="M12 17h.01" />
      </IconFrame>
    );
  }

  if (iconKey === "checkout") {
    return (
      <IconFrame iconClassName={iconClassName}>
        <circle cx="12" cy="12" r="7.5" />
        <path d="M12 8v4.5l3 2" />
        <path d="M8 3.5 5.8 5.7" />
        <path d="m16 3.5 2.2 2.2" />
      </IconFrame>
    );
  }

  if (iconKey === "breakfast") {
    return (
      <IconFrame iconClassName={iconClassName}>
        <path d="M6 10h10v3.5A5.5 5.5 0 0 1 10.5 19h-.5A5.5 5.5 0 0 1 4.5 13.5V10H6Z" />
        <path d="M16 11h1.5a2.5 2.5 0 0 1 0 5H16" />
        <path d="M8 6c-1-1.2 1-2 0-3" />
        <path d="M12 6c-1-1.2 1-2 0-3" />
        <path d="M5 20h13" />
      </IconFrame>
    );
  }

  if (iconKey === "emergency" || iconKey === "reception-info") {
    return <PhoneIcon isLight={isLight} />;
  }

  if (iconKey === "entrance") {
    return (
      <IconFrame iconClassName={iconClassName}>
        <path d="M8 21V4h9v17" />
        <path d="M11 21V7h6" />
        <path d="M14 14h.01" />
        <path d="M5 21h14" />
      </IconFrame>
    );
  }

  if (iconKey === "towels-sheets") {
    return (
      <IconFrame iconClassName={iconClassName}>
        <path d="M6 6.5h9.5a2.5 2.5 0 0 1 0 5H8.5a2.5 2.5 0 0 0 0 5H18" />
        <path d="M6 6.5a2.5 2.5 0 0 1 0 5" />
        <path d="M8.5 11.5a2.5 2.5 0 0 1 0 5" />
        <path d="M4 20h16" />
      </IconFrame>
    );
  }

  if (iconKey === "car-rental") {
    return (
      <svg
        viewBox="0 0 64 32"
        className={`h-7 w-10 ${iconClassName}`}
        fill="currentColor"
        aria-hidden="true"
      >
        <path d="M7 22.2v-4.1c0-2.1 1.5-3.9 3.6-4.2l8-1.2 7.5-7.5h14.4l8.1 7.5 7.9 1.2c2.1.3 3.6 2.1 3.6 4.2v4.1h-7.4a7 7 0 0 0-13.8 0H25.1a7 7 0 0 0-13.8 0H7Z" />
        <path d="M25.2 12.4 29.7 8h9.2l4.8 4.4H25.2Z" />
        <circle cx="18.2" cy="23" r="5.2" />
        <circle cx="45.8" cy="23" r="5.2" />
      </svg>
    );
  }

  return null;
}

export default function QuickInfoGrid({
  quickButtons,
  labels,
  mutedText,
  softCardBg,
  openInfoPopup,
  onTrack,
}: {
  quickButtons: DisplayQuickButton[];
  labels: QuickInfoLabels;
  mutedText: string;
  softCardBg: string;
  openInfoPopup: (title: string, answer: string) => void;
  onTrack?: (button: DisplayQuickButton) => void;
}) {
  const isLightCard = softCardBg.includes("bg-white");

  return (
    <section>
      <h2 className="text-xl font-bold">{labels.essential}</h2>
      <p className={`text-sm ${mutedText}`}>{labels.essentialSub}</p>

      <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3">
        {quickButtons.map((button, index) => {
          const shouldCenterLastCard =
            quickButtons.length % 3 === 1 && index === quickButtons.length - 1;
          const layoutClass = shouldCenterLastCard ? "sm:col-start-2" : "";

          return (
            <button
              key={button.key}
              onClick={() => {
                onTrack?.(button);
                openInfoPopup(button.label, button.answer);
              }}
            className={`flex min-h-[92px] flex-col items-center justify-center gap-1 rounded-[1.35rem] border px-3 py-3 text-center text-sm font-bold leading-tight shadow-md transition active:scale-[0.98] sm:min-h-[110px] sm:rounded-3xl sm:p-4 ${
              layoutClass
            } ${softCardBg}`}
          >
            <div className="flex h-8 w-10 items-center justify-center">
              <QuickIcon iconKey={button.key} isLight={isLightCard} />
            </div>
            <span className="max-w-full text-balance">{button.label}</span>
          </button>
          );
        })}
      </div>
    </section>
  );
}
