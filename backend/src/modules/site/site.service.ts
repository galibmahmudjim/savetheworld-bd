import { fileUrlFor } from "../images/image.service.js";
import { siteConfig, type SiteConfig } from "./site.data.js";

export type SiteResource = Omit<SiteConfig, "social"> & {
  social: readonly {
    label: string;
    imageId: string;
    imageUrl: string;
    href: string | null;
  }[];
};

/**
 * Resolves the image ids in the config to the URLs that serve them, so a client
 * can render the footer without a second round trip or any knowledge of how
 * image URLs are built.
 */
export function getSite(): SiteResource {
  return {
    ...siteConfig,
    social: siteConfig.social.map((entry) => ({
      ...entry,
      imageUrl: fileUrlFor(entry.imageId),
    })),
  };
}
