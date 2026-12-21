import Image from "next/image";
import Link from "next/link";
import type { NavItem, SiteResource, SiteSocial } from "@/lib/api";
import { getDictionary, localePath, type Locale } from "@/lib/i18n";

/**
 * Site footer.
 *
 * Rebuilt for layout correctness as much as for looks:
 *
 * - `flex-nowrap text-nowrap` on columns holding strings like "Dept. of Genetic
 *   Engg., & Biotechnology" forced the footer to 936px wide and would not
 *   shrink, which is what pinned the whole document to a 1442px minimum width
 *   and gave every page a horizontal scrollbar, phones included.
 * - The same seven links were listed twice: once as a 32px row at the top and
 *   again under "Quick Links". One set remains.
 * - `mt-[20vh]` plus `my-[15vh] mt-[15vh]` put up to 35vh of dead space above
 *   the footer, and the duplicated `my`/`mt` was a contradiction.
 *
 * Both the link list and the contact block are now supplied by the API, so the
 * footer and the navigation bar cannot drift apart.
 */

/**
 * Social profile URLs are not recorded anywhere in this project. The API
 * returns `href: null` for each one; those render as plain, non-clickable
 * labels rather than pretending to be interactive. Fill a `href` in
 * `backend/src/modules/site/site.data.ts` and the icon becomes a real link.
 */
function SocialRow({ label, imageUrl, href }: SiteSocial) {
  const content = (
    <>
      <Image
        src={imageUrl}
        alt=""
        width={18}
        height={18}
        aria-hidden="true"
        className="w-[18px] h-auto shrink-0"
      />
      <span>{label}</span>
    </>
  );

  const base = "site-footer__social";

  if (href === null) {
    return <li className={`${base} is-static`}>{content}</li>;
  }

  return (
    <li>
      <a
        href={href}
        target="_blank"
        rel="noopener noreferrer"
        className={`${base} site-footer__link`}
        aria-label={`${label} (opens in a new tab)`}
      >
        {content}
      </a>
    </li>
  );
}

type Props = {
  locale: Locale;
  navigation: readonly NavItem[];
  site: SiteResource;
};

const Footer = ({ navigation, site, locale }: Props) => {
  const t = getDictionary(locale);

  return (
  <footer className="site-footer">
    <div className="site-footer__inner">
      <div className="site-footer__grid">
        <nav aria-label="Footer">
          <h2 className="site-footer__head">{t.footer.explore}</h2>
          <ul className="site-footer__list">
            {navigation.map((item) => (
              <li key={item.href}>
                <Link href={item.href} className="site-footer__link">
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <div>
          <h2 className="site-footer__head">{t.footer.contact}</h2>
          <address className="site-footer__address">
            <a
              href={`mailto:${site.contact.email}`}
              className="site-footer__link"
            >
              {site.contact.email}
            </a>
            <p className="mt-2 mb-0">{t.footer.department}</p>
            <p className="mb-0">{t.footer.institution}</p>
          </address>
        </div>

        <div>
          <h2 className="site-footer__head">{t.footer.follow}</h2>
          <ul className="site-footer__list">
            {site.social.map((social) => (
              <SocialRow key={social.label} {...social} />
            ))}
          </ul>
        </div>
      </div>

      <p className="site-footer__legal">&copy;2023 {t.footer.rights}</p>
      </div>
    </footer>
  );
};

export default Footer;
