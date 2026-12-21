"use client";

import Slide from "@/components/slides/Slide";
import { IMAGE } from "@/lib/api";

const IMAGES = [
  { id: IMAGE.slideCovidPpeWaste },
];

const Main6 = () => (
  <Slide
    images={IMAGES}
    readMoreHref="/home"
    title="COVID-19 & Plastic"
  >
    <p className="slide__lead">
      Around 36 tons of CO<sub>2</sub> gas were emitted from facemask
      production. In the USA, approximately 89 million medical masks were used
      per year. The UK used nearly 24 billion masks per year. Dhaka city alone
      disposed of 3039 tons of hand gloves, 1592 tons of medical masks, and 900
      tons of hand sanitiser bottles.
    </p>
  </Slide>
);

export default Main6;
