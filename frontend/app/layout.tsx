import type { Metadata, Viewport } from "next";
import { Inter, Source_Sans_3 } from "next/font/google";
import "./globals.css";
import Headers from "@/components/header";
import NavTab from "@/components/navtab";
import Footer from "@/components/Footer";
import Providers from "@/components/Providers";
import { getNavigation, getSite, listImages } from "@/lib/api";

/*
  Both families are self-hosted by next/font instead of being pulled from
  third-party stylesheets at runtime. The slide CSS asks for "Google Sans" and
  "Source Sans Pro"; the former is proprietary and was being served from an
  unofficial cdnfonts mirror, so headings use Inter in its place. Source Sans 3
  is the maintained release of Source Sans Pro on Google Fonts.
*/
const inter = Inter({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-inter",
});

const sourceSans = Source_Sans_3({
  subsets: ["latin"],
  weight: ["400", "600", "700", "900"],
  display: "swap",
  variable: "--font-source-sans",
});

/**
 * Titles, description and social-card metadata come from `GET /api/v1/site`.
 * They used to be read from `process.env` here, which meant an unset
 * `SITE_NAME` rendered the literal string "undefined" into every page title.
 */
export async function generateMetadata(): Promise<Metadata> {
  const site = await getSite();

  return {
    metadataBase: new URL(site.url),
    title: {
      default: site.name,
      template: `%s | ${site.name}`,
    },
    description: site.description,
    applicationName: site.name,
    icons: { icon: "/favicon.ico" },
    openGraph: {
      type: "website",
      siteName: site.name,
      title: site.name,
      description: site.description,
      url: site.url,
    },
    twitter: {
      card: "summary_large_image",
      title: site.name,
      description: site.description,
      site: site.twitter.site ?? undefined,
      creator: site.twitter.creator ?? undefined,
    },
    robots: { index: true, follow: true },
  };
}

export const viewport: Viewport = {
  themeColor: "#23336A",
  width: "device-width",
  initialScale: 1,
};

export default async function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  /*
    Three requests for the whole app, each cached by Next.js for
    `API_REVALIDATE_SECONDS`. The image catalog is fetched here rather than per
    figure so no individual image waits on the network to learn its alt text or
    intrinsic size, and every page shares one copy.
  */
  const [images, navigation, site] = await Promise.all([
    listImages(),
    getNavigation(),
    getSite(),
  ]);

  return (
    <html lang="en" className={`${inter.variable} ${sourceSans.variable}`}>
      <head>
        {/*
          Bootstrap's stylesheet is kept because the nav dropdowns are built
          from its classes. Its *JavaScript* bundle is gone: the dropdowns are
          driven by React state now, so a blocked CDN no longer takes the whole
          navigation down with it.

          Also removed here: two different Font Awesome releases (no `fa-*`
          class appears anywhere in the project), the Swiper CSS/JS pair (Swiper
          is not imported by any component), and a hotlink to
          getbootstrap.com's own documentation stylesheet, which is not a
          supported CDN target and can change without warning.
        */}
        <link rel="preconnect" href="https://cdn.jsdelivr.net" />
        <link
          href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.3/dist/css/bootstrap.min.css"
          rel="stylesheet"
        />
        <link rel="preconnect" href="https://fonts.maateen.me" />
        <link
          href="https://fonts.maateen.me/kalpurush/font.css"
          rel="stylesheet"
        />
      </head>

      <body className="homepage-layout">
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

          <Footer navigation={navigation} site={site} />
        </Providers>
      </body>
    </html>
  );
}
