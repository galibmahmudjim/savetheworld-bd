import { navigation } from "./navigation.data.js";
import type { NavItem } from "./navigation.types.js";

export function listNavigation(): readonly NavItem[] {
  return navigation;
}
