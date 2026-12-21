"use client";

import Link from "next/link";
import "../styles/header.css";
import ApiImage from "./images/ApiImage";
import { useLanguage } from "./LanguageProvider";
import { useScrollState } from "@/lib/useScrollState";
import { IMAGE, type SiteResource } from "@/lib/api";
import type { Language } from "@/lib/site";

/**
 * Language switcher.
 *
 * Was two labels each preceded by a dot icon, where the filled dot was driven
 * purely by `:hover` in CSS and so never showed the language actually in use.
 * A segmented control states the choice and the available alternative in one
 * glance, and the sliding thumb makes the change legible.
 */
function LanguageSelect({
  options,
}: {
  options: readonly { value: Language; label: string }[];
}) {
  const { language, setLanguage, isHydrated } = useLanguage();
  const activeIndex = options.findIndex((o) => o.value === language);

  return (
    <div className="lang" role="group" aria-label="Select language">
      {/* Before hydration the thumb is hidden, so server and client markup
          match and React does not warn about a mismatch. */}
      {isHydrated ? (
        <span
          className="lang__thumb"
          aria-hidden="true"
          style={{ transform: `translateX(${activeIndex * 100}%)` }}
        />
      ) : null}

      {options.map((option) => {
        const isSelected = isHydrated && language === option.value;
        return (
          <button
            key={option.value}
            type="button"
            onClick={() => setLanguage(option.value)}
            aria-pressed={isSelected}
            className={`lang__opt${isSelected ? " is-active" : ""}`}
          >
            {option.label}
          </button>
        );
      })}
    </div>
  );
}

const Headers = ({ site }: { site: SiteResource }): JSX.Element => {
  const { atTop, hasScrolled } = useScrollState();

  /*
    Offered languages come from `GET /api/v1/site` rather than a constant here.
    The order is reversed so Bangla sits on the left, which is how the original
    control was laid out.
  */
  const languageOptions = [...site.languages]
    .reverse()
    .map((entry) => ({ value: entry.code as Language, label: entry.label }));

  // Before the first scroll neither class is set, matching the old handler,
  // which only touched these elements once a scroll event had fired.
  const revealClass = !hasScrolled ? "" : atTop ? "movein" : "moveout";

  return (
    <div
      className={`header justify-center items-center${
        hasScrolled && !atTop ? " is-scrolled" : ""
      }`}
    >
      <div className="header-1">
        <Link href="/main" className="left h-full" aria-label={`${site.name} — home`}>
          <ApiImage
            id={IMAGE.logoWordmark}
            className="logo h-[100%]"
            alt={site.name}
            priority
          />
        </Link>

        <div id="center-header" className={`center ${revealClass}`}>
          <div className="title-eyebrow">Research &amp; Awareness Initiative</div>
          <div className="title-h1">
            A Plastic Pollution Awareness Portal
          </div>
        </div>

        <div id="right-header" className={`right ${revealClass}`}>
          <div className="right-logos">
            <ApiImage id={IMAGE.partnerDuEwu} className="duewu" priority />
          </div>
          <div className="right-lang">
            <LanguageSelect options={languageOptions} />
          </div>
        </div>
      </div>
    </div>
  );
};

export default Headers;
