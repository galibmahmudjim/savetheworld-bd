"use client";

import Slide from "@/components/slides/Slide";
import { IMAGE } from "@/lib/api";

const IMAGES = [
  { id: IMAGE.slideMicroplasticsMagnified },
  { id: IMAGE.slideMicroplasticsSample },
];

const Main8 = () => (
  <Slide
    images={IMAGES}
    readMoreHref="/Home"
    title="Microplastics Facts"
    bullets={[
      "Plastics below 5 millimetres in size are classified as “microplastics.”",
      "Microplastics can enter the human body via ingestion or inhalation, leading to various health issues.",
      "Over 8 million tons of plastic waste enter the oceans annually",
    ]}
  />
);

export default Main8;
