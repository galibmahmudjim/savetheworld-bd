"use client";

import Slide from "@/components/slides/Slide";
import { IMAGE } from "@/lib/api";

const IMAGES = [
  { id: IMAGE.slideLandWaste },
  { id: IMAGE.slideWaterwayPollution },
];

const Main3 = () => (
  <Slide
    images={IMAGES}
    readMoreHref="/Home"
    bullets={[
      "More than 80% of plastic waste ends up inland",
      "Only around 10% of total world plastic is recycled",
    ]}
  />
);

export default Main3;
