"use client";

import Slide from "@/components/slides/Slide";
import { IMAGE } from "@/lib/api";

const IMAGES = [
  { id: IMAGE.logoFigureLarge },
  { id: IMAGE.slideClimateCollage },
];

const HomeMain = () => (
  <Slide
    images={IMAGES}
    priority
    readMoreHref="/Home"
    title="Save The World, Bangladesh"
    lead={
      <p>
        This portal is dedicated to raising awareness among people from all
        walks of life about the detrimental effects of plastic pollution on the
        environment, and it promotes sustainable solutions to reduce plastic
        waste
      </p>
    }
  />
);

export default HomeMain;
