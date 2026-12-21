"use client";

import Slide from "@/components/slides/Slide";
import { IMAGE } from "@/lib/api";

const IMAGES = [
  { id: IMAGE.slideRiverChoked },
  { id: IMAGE.slideRiverbankAccumulation },
];

const Main7 = () => (
  <Slide
    images={IMAGES}
    readMoreHref="/Home"
    title="River Pollution Soars from Plastics"
  >
    <p className="slide__lead">
      Rivers in Bangladesh receive 24 times more plastic waste from neighboring
      countries than what the country itself contributes. This influx poses a
      serious threat to river ecosystems, waterways, human health, and maritime
      biodiversity
    </p>
  </Slide>
);

export default Main7;
