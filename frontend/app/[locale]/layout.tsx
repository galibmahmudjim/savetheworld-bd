import { notFound } from "next/navigation";
import type { Metadata } from "next";
import {
  DEFAULT_LOCALE,
  LOCALES,
  LOCALE_TAGS,
  getDictionary,
  isLocale,
  type Locale,
} from "@/lib/i18n";
import { LocaleProvider } from "@/components/i18n/LocaleProvider";
import Headers from "@/components/header";
import NavTab from "@/components/navtab";
import Footer from "@/components/Footer";
import Providers from "@/components/Providers";
import { getNavigation, getSite, listImages } from "@/lib/api";
import { siteUrl } from "@/lib/site-url";

type Props = {
  children: React.ReactNode;
  params: { locale: string };
};

/**
 * Both locales are known at build time, so every page is prerendered twice
 * rather than resolved per request.
 */
export function generateStaticParams(): { locale: Locale }[] {
  return LOCALES.map((locale) => ({ locale }));
}

export function generateMetadata({ params }: Props): Metadata {
  const locale = isLocale(params.locale) ? params.locale : DEFAULT_LOCALE;
  const t = getDictionary(locale);

  /*
    `alternates` tells search engines the two URLs are the same page in
    different languages, which is what stops them competing with each other and
    lets a Bangla reader land on the Bangla version from a search result.
  */
  return {
    title: { default: t.meta.title, template: `%s | ${t.meta.title}` },
    description: t.meta.description,
    alternates: {
      languages: {
        en: siteUrl("/"),
        "bn-BD": siteUrl("/bn"),
      },
    },
    openGraph: {
      title: t.meta.title,
      description: t.meta.description,
      locale: LOCALE_TAGS[locale],
    },
  };
}

export default async function LocaleLayout({ children, params }: Props) {
  if (!isLocale(params.locale)) {
    // Middleware rewrites unprefixed paths onto the default locale, so a
    // non-locale segment reaching here is a genuinely unknown URL.
    notFound();
  }

  /*
    `<html lang>` lives in the root layout, which sits above this segment and
    cannot see the locale. Reading it from a request header there would force
    every page out of static generation for one attribute, so the content
    subtree is marked instead — which is what a screen reader, a translation
    tool and a hyphenation engine actually consult for a run of text. The
    document-level attribute is corrected on hydration by LocaleProvider, and
    `alternates.languages` above tells crawlers how the two versions relate.
  */
  /*
    Three requests for the whole app, each cached by Next.js for
    `API_REVALIDATE_SECONDS`. The image catalog is fetched once here rather
    than per figure, so no individual image waits on the network to learn its
    alt text or intrinsic size.
  */
  const [images, navigation, site] = await Promise.all([
    listImages(),
    getNavigation(),
    getSite(),
  ]);

  return (
    <LocaleProvider locale={params.locale}>
      <div className="locale-root" lang={LOCALE_TAGS[params.locale]}>
    <Providers images={images}>
      {/*
        These two elements are in-flow spacers that hold the place of the
        fixed .header and .nav-container. Their heights must match the
        chrome tokens exactly, or content slides underneath the navigation.
      */}
      <header className="w-full" style={{ height: "var(--header-h)" }}>
        <Headers site={site} />
      </header>
      <nav style={{ height: "var(--nav-h)" }}>
        <NavTab items={navigation} />
      </nav>

      <div className="background-container" aria-hidden="true">
        <div className="background" />
      </div>

      <main className="site-main pt-4">{children}</main>

      <Footer navigation={navigation} site={site} locale={params.locale} />
    </Providers>
      </div>
    </LocaleProvider>
  );
}
