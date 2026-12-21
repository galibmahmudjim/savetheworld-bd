"use client";

import KidsSlide from "./KidsSlide";

const Main7 = () => (
  <KidsSlide
    eyebrow="Wildlife & Birds"
    title="Keep the Skies & Coasts Safe"
    stat="1 Million Birds / Year"
    description="1 million birds per year die due to plastic pollution. Together, we can keep Bangladesh’s nature clean, green, and plastic-free!"
    artwork={{
      src: "/images/kids/bird.png",
      alt: "Seabird tangled in plastic rings",
    }}
    badges={[
      { label: "Be an Earth Hero", tone: "green" },
      { label: "Plastic-Free Future", tone: "amber" },
    ]}
  />
);

export default Main7;
