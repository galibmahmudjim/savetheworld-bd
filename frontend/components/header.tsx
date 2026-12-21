"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LOCALES,
  LOCALE_LABELS,
  LOCALE_TAGS,
  localePath,
  stripLocale,
} from "@/lib/i18n";
import { useLocale } from "./i18n/LocaleProvider";
import "../styles/header.css";
import ApiImage from "./images/ApiImage";
import { useScrollState } from "@/lib/useScrollState";
import { IMAGE, type SiteResource } from "@/lib/api";

/**
 * Language switcher.
 *
 * Each language is a real URL now (`/main` and `/bn/main`), so these are links
 * rather than buttons flipping a stored flag. That means a Bangla page can be
 * shared, bookmarked and indexed as Bangla — none of which was possible when
 * the choice lived only in the visitor's browser.
 *
 * The link points at the current page in the other language, so switching
 * keeps your place instead of returning you to the landing deck.
 */
function LanguageSelect() {
  const { locale, t } = useLocale();
  const pathname = usePathname();
  const { path } = stripLocale(pathname);
  const activeIndex = LOCALES.indexOf(locale);

  return (
    <div className="lang" role="group" aria-label={t.common.selectLanguage}>
      <span
        className="lang__thumb"
        aria-hidden="true"
        style={{ transform: `translateX(${activeIndex * 100}%)` }}
      />

      {LOCALES.map((option) => {
        const isSelected = option === locale;
        return (
          <Link
            key={option}
            href={localePath(option, path)}
            hrefLang={LOCALE_TAGS[option]}
            aria-current={isSelected ? "true" : undefined}
            className={`lang__opt${isSelected ? " is-active" : ""}`}
          >
            {LOCALE_LABELS[option]}
          </Link>
        );
      })}
    </div>
  );
}

const Headers = ({ site }: { site: SiteResource }): JSX.Element => {
  const { atTop, hasScrolled } = useScrollState();
  const { locale, t } = useLocale();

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
        <Link href={localePath(locale, "/main")} className="left h-full" aria-label={`${site.name} — home`}>
          <ApiImage
            id={IMAGE.logoWordmark}
            className="logo h-[100%]"
            alt={site.name}
            priority
          />
        </Link>

        <div id="center-header" className={`center ${revealClass}`}>
          <div className="title-eyebrow">{t.header.eyebrow}</div>
          <div className="title-h1">{t.header.tagline}</div>
        </div>

        <div id="right-header" className={`right ${revealClass}`}>
          <div className="right-logos">
            <ApiImage id={IMAGE.partnerDuEwu} className="duewu" priority />
          </div>
          <div className="right-lang">
            <LanguageSelect />
          </div>
        </div>
      </div>
    </div>
  );
};

export default Headers;
