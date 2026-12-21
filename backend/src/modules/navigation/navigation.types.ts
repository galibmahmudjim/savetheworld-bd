export type NavSection = {
  label: string;
  /** Section number the destination page reads from `?index=`. */
  index: number;
};

export type NavItem = {
  label: string;
  href: string;
  sections: readonly NavSection[];
};
