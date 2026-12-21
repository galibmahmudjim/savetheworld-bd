"use client";

import Slide from "@/components/slides/Slide";
import { IMAGE } from "@/lib/api";

const IMAGES = [
  { id: IMAGE.slidePersistentPlastics },
  { id: IMAGE.slideWaterwayPollution },
];

const Main4 = () => (
  <Slide
    images={IMAGES}
    readMoreHref="/home"
    title="Plastic is not biodegradable"
    bullets={[
      "Plastic bags last for 20 years",
      "Plastic bottles last for 450 years",
      "Fishing line lasts for 600 years",
    ]}
  />
);

export default Main4;
