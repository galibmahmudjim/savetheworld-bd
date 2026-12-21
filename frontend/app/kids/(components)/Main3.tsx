"use client";

import KidsSlide from "./KidsSlide";

const Main3 = () => (
  <KidsSlide
    eyebrow="Plastic Bottles"
    title="Say No to Single-Use Bottles"
    stat="1.3 Billion Bottles / Day"
    description="Globally, 1.3 billion plastic bottles are used every day. Carrying your own reusable water bottle keeps hundreds of plastic bottles out of landfills and rivers!"
    artwork={{
      src: "/images/kids/bottles.png",
      alt: "Single-use plastic bottles",
    }}
    badges={[{ label: "Use a Reusable Bottle", tone: "green" }]}
  />
);

export default Main3;
