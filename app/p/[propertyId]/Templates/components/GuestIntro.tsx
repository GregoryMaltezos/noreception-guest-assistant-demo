import type { PremiumClientProperty } from "@/lib/Clients/types";
import Image from "next/image";

type GuestIntroLabels = {
  introTitle: string;
  introText: string;
  needSomethingElse: string;
  contactReceptionLink: string;
  receptionPopupTitle: string;
};

export default function GuestIntro({
  property,
  labels,
  isDark,
  mutedText,
  openInfoPopup,
}: {
  property: PremiumClientProperty;
  labels: GuestIntroLabels;
  isDark: boolean;
  mutedText: string;
  openInfoPopup: (title: string, answer: string, kind?: "info" | "reception") => void;
}) {
  const backgroundClassName =
    property.branding.backgroundClassName ??
    (isDark
      ? property.branding.darkBackgroundClassName ?? "opacity-10"
      : property.branding.lightBackgroundClassName ?? "opacity-35");

  const logoClassName =
    property.branding.logoClassName ??
    (isDark
      ? property.branding.darkLogoClassName ?? ""
      : property.branding.lightLogoClassName ?? "");
  const showIntroLogo = property.branding.showHeaderText !== false;
  const compactIntro = property.branding.showHeaderText === false;

  return (
    <section
      className={`relative overflow-hidden rounded-[2rem] shadow-md ${
        compactIntro ? "p-4 sm:p-5" : "p-5"
      } ${
        isDark
          ? compactIntro
            ? "bg-[#24263d]"
            : "bg-[#24263d]"
          : compactIntro
            ? "bg-white"
            : "bg-violet-100"
      }`}
    >
      <Image
        src={property.branding.background}
        alt=""
        fill
        sizes="(max-width: 768px) 100vw, 768px"
        className={`object-cover ${
          compactIntro
            ? isDark
              ? "opacity-24"
              : "opacity-30 saturate-[0.95] contrast-[0.95]"
            : backgroundClassName
        }`}
      />

      <div
        className={`absolute inset-0 ${
          compactIntro
            ? isDark
              ? "bg-[#24263d]/72"
              : "bg-white/68"
            : "bg-transparent"
        }`}
      />

      <div className="relative z-10 flex items-center gap-4">
        {showIntroLogo ? (
          <Image
            src={property.branding.logo}
            alt=""
            width={260}
            height={90}
            sizes="(max-width: 768px) 100vw, 768px"
            className={`h-16 w-32 shrink-0 object-contain sm:h-24 sm:w-52 ${logoClassName}`}
          />
        ) : null}

        <div className="min-w-0">
          <h2 className="text-xl font-bold">{labels.introTitle}</h2>

          <p className={`mt-2 max-w-[720px] text-sm leading-6 ${mutedText}`}>
            {labels.introText}
          </p>

          <p className="mt-2 text-sm">
            {labels.needSomethingElse}{" "}
            <button
              onClick={() =>
                openInfoPopup(
                  labels.receptionPopupTitle,
                  "",
                  "reception"
                )
              }
              className="font-semibold text-violet-500 underline hover:text-violet-400"
            >
              {labels.contactReceptionLink}
            </button>
            .
          </p>
        </div>
      </div>
    </section>
  );
}
