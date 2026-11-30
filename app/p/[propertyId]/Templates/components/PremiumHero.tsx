"use client";

import type { Language, PremiumClientProperty } from "@/lib/Clients/types";
import { getLocalizedText } from "@/lib/Modules/Assistant/matching";
import Image from "next/image";
import { useState } from "react";

type PremiumHeroLabels = {
  light: string;
  dark: string;
};

export default function PremiumHero({
  property,
  language,
  isDark,
  cardBg,
  mutedText,
  labels,
  changeLanguage,
  toggleTheme,
}: {
  property: PremiumClientProperty;
  language: Language;
  isDark: boolean;
  cardBg: string;
  mutedText: string;
  labels: PremiumHeroLabels;
  changeLanguage: (nextLanguage: Language) => void;
  toggleTheme: () => void;
}) {
  const [isLanguageOpen, setIsLanguageOpen] = useState(false);
  const headerBackgroundClassName =
    property.branding.headerBackgroundClassName ??
    (isDark
      ? property.branding.darkHeaderBackgroundClassName ?? "opacity-12"
      : property.branding.lightHeaderBackgroundClassName ?? "opacity-28");

  const logoClassName =
    property.branding.logoClassName ??
    (isDark
      ? property.branding.darkLogoClassName ?? ""
      : property.branding.lightLogoClassName ?? "");
  const logoContainerClassName =
    property.branding.logoContainerClassName ?? "";
  const showHeaderText = property.branding.showHeaderText !== false;
  const fullLogoHeader = !showHeaderText;
  const fullLogoOverlayClass = isDark
    ? "opacity-35"
    : "opacity-48 saturate-[0.95] contrast-[0.95]";
  const fullLogoTintClass = isDark
    ? "bg-[#252740]/54"
    : "bg-white/52";
  const fullLogoControlClass = isDark
    ? "border-violet-200 bg-white text-violet-700 shadow-sm"
    : "border-[#30314c] bg-[#292b45] text-violet-50 shadow-md";
  const dropdownPanelClass = isDark
    ? "border-white/10 bg-[#2f3150]/95 text-violet-50 shadow-2xl shadow-black/30"
    : "border-violet-200 bg-white/95 text-[#292b45] shadow-2xl shadow-violet-200/50";
  const dropdownOptionClass = isDark ? "hover:bg-white/10" : "hover:bg-violet-50";
  const selectedDropdownOptionClass = isDark
    ? "bg-violet-300/18 text-white"
    : "bg-[#292b45] text-violet-50";
  const tagline = getLocalizedText(property.branding.tagline, language);
  const languageOptions: { value: Language; label: string; name: string }[] = [
    { value: "en", label: "EN", name: "English" },
    { value: "el", label: "EL", name: "Ελληνικά" },
    { value: "tr", label: "TR", name: "Türkçe" },
  ];

  return (
    <header
      className={`relative z-30 overflow-visible rounded-[1.45rem] shadow-lg sm:rounded-[2rem] ${
        fullLogoHeader
          ? isDark
            ? "bg-[#252740] p-4 text-violet-50 ring-1 ring-white/5 sm:p-6"
            : "bg-white p-4 text-slate-950 ring-1 ring-violet-100 sm:p-6"
          : `p-5 sm:p-6 ${cardBg}`
      }`}
    >
      <div className="absolute inset-0 overflow-hidden rounded-[1.45rem] sm:rounded-[2rem]">
        <Image
          src={property.branding.background}
          alt=""
          fill
          loading="eager"
          sizes="(max-width: 768px) 100vw, 768px"
          className={`object-cover ${
            fullLogoHeader ? fullLogoOverlayClass : headerBackgroundClassName
          }`}
          priority
        />

        {fullLogoHeader ? (
          <div className={`absolute inset-0 ${fullLogoTintClass}`} />
        ) : null}
      </div>

      <div
        className={`relative flex items-center gap-3 sm:gap-4 ${
          fullLogoHeader
            ? "justify-start pl-1 pr-[5.35rem] sm:pl-5 sm:pr-32"
            : "justify-between"
        }`}
      >
        <div
          className={`min-w-0 ${
            fullLogoHeader
              ? "flex w-full flex-col items-start"
              : logoContainerClassName
          }`}
        >
          <div
            className={`flex min-w-0 items-center gap-3 sm:gap-5 ${
              fullLogoHeader ? "w-full max-w-[315px] sm:max-w-[400px]" : ""
            }`}
          >
            <Image
              src={property.branding.logo}
              alt=""
              width={560}
              height={190}
              sizes="(max-width: 768px) 100vw, 768px"
              className={`h-auto w-full shrink-0 object-contain ${logoClassName}`}
              priority
            />

            {showHeaderText ? (
              <div className="min-w-0">
                <h1
                  className={`font-serif text-3xl font-bold tracking-[0.16em] sm:text-5xl ${
                    isDark ? "text-violet-200" : "text-violet-900"
                  }`}
                >
                  {property.branding.name}
                </h1>

                <p
                  className={`mt-1 text-[9px] font-bold tracking-[0.28em] sm:text-xs ${
                    isDark ? "text-violet-200/80" : "text-violet-900"
                  }`}
                >
                  {property.branding.subtitle}
                </p>

                <p className={`mt-3 max-w-[230px] text-xs italic leading-5 ${mutedText}`}>
                  {tagline}
                </p>
              </div>
            ) : null}
          </div>

          {!showHeaderText ? (
            <p
              className={`ml-[1.65rem] mt-1 max-w-[235px] text-left text-[11px] italic leading-[0.95rem] sm:ml-[2.5rem] sm:max-w-[400px] sm:text-sm sm:leading-3 ${
                isDark ? "text-violet-100/85" : "text-slate-600"
              }`}
            >
              {tagline}
            </p>
          ) : null}
        </div>

        <div
          className={`z-40 flex shrink-0 flex-col gap-1.5 sm:gap-2 ${
            fullLogoHeader ? "absolute right-0 top-1/2 -translate-y-1/2" : ""
          }`}
        >
          <div className="relative">
            <button
              type="button"
              onClick={() => setIsLanguageOpen((value) => !value)}
              className={`flex min-w-[4.15rem] items-center justify-center gap-1.5 rounded-full border px-3 py-2 text-center text-xs font-bold leading-none sm:min-w-[5.4rem] sm:gap-2 sm:px-4 sm:py-3 sm:text-sm ${
                fullLogoHeader
                  ? fullLogoControlClass
                  : "border-violet-200 bg-white text-violet-700 shadow-sm"
              }`}
              aria-expanded={isLanguageOpen}
              aria-label="Change language"
            >
              {language.toUpperCase()}
              <span
                className={`inline-flex h-3 w-3 items-center justify-center text-[9px] leading-none transition ${
                  isLanguageOpen ? "rotate-180" : ""
                }`}
                aria-hidden="true"
              >
                ▼
              </span>
            </button>

            {isLanguageOpen ? (
              <div
                className={`absolute right-0 top-[calc(100%+0.35rem)] z-[60] w-32 overflow-hidden rounded-2xl border p-1 backdrop-blur-md sm:w-40 ${dropdownPanelClass}`}
              >
                {languageOptions.map((option) => {
                  const selected = option.value === language;

                  return (
                    <button
                      key={option.value}
                      type="button"
                      onClick={() => {
                        changeLanguage(option.value);
                        setIsLanguageOpen(false);
                      }}
                      className={`flex w-full items-center justify-between rounded-xl px-3 py-2.5 text-left text-sm font-bold transition ${
                        selected
                          ? selectedDropdownOptionClass
                          : dropdownOptionClass
                      }`}
                    >
                      <span>{option.name}</span>
                      <span className="text-xs opacity-75">{option.label}</span>
                    </button>
                  );
                })}
              </div>
            ) : null}
          </div>

          <button
            onClick={toggleTheme}
            className={`min-w-[4.15rem] rounded-full border px-3 py-2 text-center text-xs font-bold sm:min-w-[5.4rem] sm:px-4 sm:py-3 sm:text-sm ${
              fullLogoHeader
                ? fullLogoControlClass
                : "border-violet-200 bg-white text-violet-700 shadow-sm"
            }`}
          >
            {isDark ? labels.light : labels.dark}
          </button>
        </div>
      </div>
    </header>
  );
}
