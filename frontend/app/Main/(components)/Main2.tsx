"use client";

import Slide from "@/components/slides/Slide";
import { IMAGE } from "@/lib/api";

const IMAGES = [
  { id: IMAGE.slideWaterwayPollution },
  { id: IMAGE.slideShorelineDebris },
];

const Main2 = () => (
  <Slide
    images={IMAGES}
    readMoreHref="/Home"
    lead={
      <p>
        Plastic pollution poses a serious threat to the environment, wildlife,
        and human health. It is estimated that by 2050, there will be more
        plastic in the oceans than fish.
      </p>
    }
  />
);

export default Main2;
