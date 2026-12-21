"use client";

import KidsSlide from "./KidsSlide";

const HomeMain = () => (
  <KidsSlide
    eyebrow="Kids’ Corner"
    title="Be an Earth Hero!"
    description="Join Shuddho and Dipti to protect the environment, reduce plastic waste, and promote sustainability every day."
    character="both"
    split
    badges={[
      { label: "Reduce", tone: "green" },
      { label: "Reuse", tone: "amber" },
      { label: "Recycle", tone: "blue" },
    ]}
  />
);

export default HomeMain;
