"use client";

import Slide from "@/components/slides/Slide";
import { useLocale } from "@/components/i18n/LocaleProvider";
import { IMAGE } from "@/lib/api";

const IMAGES = [
  { id: IMAGE.slideLandWaste },
  { id: IMAGE.slideWaterwayPollution },
];

const Main3 = () => {
  const { t } = useLocale();

  return (
    <Slide
      images={IMAGES}
      readMoreHref="/home"
      bullets={[t.slides.waste.inland, t.slides.waste.recycled]}
    />
  );
};

export default Main3;
