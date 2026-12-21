"use client";

import KidsSlide from "./KidsSlide";

const Main5 = () => (
  <KidsSlide
    eyebrow="Ocean Wildlife"
    title="Protect Sea Turtles"
    stat="50%+ of Sea Turtles"
    description="More than half of the world’s sea turtles have plastic in their stomachs because floating plastic bags look just like jellyfish to them."
    artwork={{
      src: "/images/kids/turtle.png",
      alt: "Sea turtle entangled in plastic waste",
    }}
    badges={[{ label: "Keep Beaches Clean", tone: "blue" }]}
  />
);

export default Main5;
