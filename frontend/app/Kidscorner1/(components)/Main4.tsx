"use client";

import KidsSlide from "./KidsSlide";

const Main4 = () => (
  <KidsSlide
    eyebrow="Plastic Straws"
    title="Skip the Plastic Straw"
    stat="500 Million+ Straws / Day"
    description="Over 500 million plastic straws are used each day. Choose a reusable metal or bamboo straw—or sip straight from your cup!"
    artwork={{
      src: "/images/kids/straws.png",
      alt: "Colorful single-use plastic straws",
    }}
    badges={[{ label: "Choose Reusable Straws", tone: "amber" }]}
  />
);

export default Main4;
