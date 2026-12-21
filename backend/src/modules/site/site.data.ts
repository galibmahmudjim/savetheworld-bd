/**
 * Site-wide metadata.
 *
 * These used to be read from `process.env` directly in the root layout, which
 * meant an unset `SITE_NAME` rendered the literal string "undefined" into every
 * page title. Env vars are still honoured, but each one now has a real
 * fallback, and the values are served to any client rather than being baked
 * into one build.
 */
export type SiteConfig = {
  name: string;
  description: string;
  url: string;
  contact: {
    email: string;
    department: string;
    institution: string;
  };
  social: readonly {
    label: string;
    imageId: string;
    href: string | null;
  }[];
  languages: readonly { code: string; label: string }[];
  defaultLanguage: string;
  twitter: { site: string | null; creator: string | null };
};

export const siteConfig: SiteConfig = {
  name: process.env.SITE_NAME ?? "Save The World",
  description:
    "A plastic pollution awareness portal developed as a research collaboration between the University of Dhaka and East West University, Bangladesh.",
  url: process.env.SITE_URL ?? "https://savetheworldbd.org",
  contact: {
    email: "jesmin@du.ac.bd",
    department: "Dept. of Genetic Engg., & Biotechnology",
    institution: "University of Dhaka, Bangladesh",
  },
  /**
   * Profile URLs are not recorded anywhere in this project. An entry with a
   * `null` href is rendered as a plain label rather than a link that goes
   * nowhere; fill one in and it becomes clickable.
   */
  social: [
    { label: "Facebook", imageId: "social-facebook", href: null },
    { label: "YouTube", imageId: "social-youtube", href: null },
    { label: "Twitter", imageId: "social-twitter", href: null },
    { label: "Instagram", imageId: "social-instagram", href: null },
  ],
  languages: [
    { code: "english", label: "English" },
    { code: "bangla", label: "বাংলা" },
  ],
  defaultLanguage: "english",
  twitter: {
    site: process.env.TWITTER_SITE ?? null,
    creator: process.env.TWITTER_CREATOR ?? null,
  },
};
