import { apiGet } from "./client";
import type { NavItem } from "./types";

/** The menu tree, with each page's deep-linkable sections. */
export function getNavigation(): Promise<NavItem[]> {
  return apiGet<NavItem[]>("/navigation");
}
