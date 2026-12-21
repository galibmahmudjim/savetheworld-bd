"use client";

import KidsSlide from "./KidsSlide";

const Main2 = () => (
  <KidsSlide
    eyebrow="Plastic Waste"
    title="Facts & Figures"
    description="Everyday single-use plastics pile up in our rivers and oceans. Let’s discover how much plastic is used around the world—and how we can help!"
    character="shuddho"
    badges={[
      { label: "Learn the Facts", tone: "blue" },
      { label: "Save Our Rivers", tone: "green" },
    ]}
  />
);

export default Main2;
