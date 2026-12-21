"use client";

import KidsSlide from "../(components)/KidsSlide";

const HomeMain = () => (
  <KidsSlide
    eyebrow="Smart Swaps"
    title="Everyday Alternatives to Plastic"
    description="Swap single-use plastic bags, bottles, and straws for cloth totes, steel bottles, and bamboo or paper alternatives. Small daily habits make a big difference!"
    character="both"
    badges={[
      { label: "Cloth Bags", tone: "green" },
      { label: "Steel Bottles", tone: "blue" },
      { label: "Bamboo & Paper", tone: "amber" },
    ]}
  />
);

export default HomeMain;
