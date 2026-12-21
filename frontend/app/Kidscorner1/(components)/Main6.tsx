"use client";

import KidsSlide from "./KidsSlide";

const Main6 = () => (
  <KidsSlide
    eyebrow="Marine Life"
    title="Save Ocean Animals"
    stat="100,000+ Animals / Year"
    description="Over 100,000 marine animals die each year due to ocean plastic. Always put waste in the bin and never litter near ponds, canals, or rivers."
    artwork={{
      src: "/images/kids/fish.png",
      alt: "Fish trapped inside a plastic bag",
    }}
    badges={[{ label: "Protect Marine Life", tone: "blue" }]}
  />
);

export default Main6;
