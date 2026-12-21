/** Absolute URL for the deployed site, used for canonical and hreflang tags. */
const BASE =
  process.env.NEXT_PUBLIC_SITE_URL ?? "https://savetheworld-bd-web.vercel.app";

export function siteUrl(path: string): string {
  return new URL(path, BASE).toString();
}
