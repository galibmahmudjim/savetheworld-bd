import { apiGet } from "./client";
import type { SiteResource } from "./types";

/** Name, description, contact details, social links and available languages. */
export function getSite(): Promise<SiteResource> {
  return apiGet<SiteResource>("/site");
}
