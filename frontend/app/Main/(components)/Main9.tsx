"use client";

import Slide from "@/components/slides/Slide";
import { IMAGE } from "@/lib/api";

const IMAGES = [
  { id: IMAGE.slideBurningPlastic },
];

const Main9 = () => (
  <Slide
    images={IMAGES}
    readMoreHref="/Home"
    lead={
      <p>
        Plastic contributes up to 5,000 times more to global warming than carbon
        dioxide
      </p>
    }
  />
);

export default Main9;
