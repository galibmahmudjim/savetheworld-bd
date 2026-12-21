import type { NavItem } from "./navigation.types.js";

/**
 * The site's navigation tree.
 *
 * Served from the API so the menu, the footer's "Explore" column and any future
 * client all read the same list. One route here was previously written as
 * `/Kidscorner`, which does not exist -- the page is `/Kidscorner1`.
 */
export const navigation: readonly NavItem[] = [
  {
    label: "Home",
    href: "/Home",
    sections: [
      { label: "About Plastics", index: 1 },
      { label: "Plastic Waste", index: 2 },
      { label: "Life of plastics", index: 3 },
      { label: "Global Top Plastic Producers", index: 4 },
      { label: "COVID-19 & Plastic", index: 5 },
    ],
  },
  {
    label: "Plastic Threat",
    href: "/Plastic-threat",
    sections: [
      { label: "Effect on Environment", index: 1 },
      { label: "Air Pollution", index: 2 },
      { label: "Soil Pollution", index: 3 },
      { label: "Marine Pollution", index: 4 },
      { label: "Human Health", index: 5 },
      { label: "Climate Change", index: 6 },
      { label: "Social Impact", index: 7 },
      { label: "Economic Burden", index: 8 },
    ],
  },
  {
    label: "Facts & Figures",
    href: "/Facts&Figs",
    sections: [
      { label: "Global plastic waste generation", index: 1 },
      { label: "Plastic in Bangladesh Statistics", index: 2 },
      { label: "Plastic Industries & Revenue (Industrial Impact)", index: 3 },
      { label: "Plastic Industry & Pollution", index: 4 },
    ],
  },
  {
    label: "3R",
    href: "/3R",
    sections: [
      { label: "Reduce", index: 1 },
      { label: "Countries banned plastic", index: 2 },
      { label: "Reuse & Recycle", index: 3 },
      { label: "Plastic Alternatives", index: 4 },
      { label: "Bangladesh 3R perspectives", index: 5 },
      { label: "Solutions to tackle plastic waste", index: 6 },
    ],
  },
  { label: "Kids’ Corner", href: "/Kidscorner1", sections: [] },
  { label: "Media", href: "/media", sections: [] },
  {
    label: "FAQ",
    href: "/FAQ",
    sections: [
      { label: "Our Missions", index: 1 },
      { label: "Who we are?", index: 2 },
      { label: "Want to join us?", index: 3 },
      { label: "Upcoming Events", index: 4 },
      { label: "Want to be a part of the survey?", index: 5 },
      { label: "Willing to pay/ donate to save the earth?", index: 6 },
    ],
  },
];
