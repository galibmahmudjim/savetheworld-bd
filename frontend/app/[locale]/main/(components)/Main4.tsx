"use client";

import Slide from "@/components/slides/Slide";
import { useLocale } from "@/components/i18n/LocaleProvider";
import { IMAGE } from "@/lib/api";

const IMAGES = [
  { id: IMAGE.slidePersistentPlastics },
  { id: IMAGE.slideWaterwayPollution },
];

const Main4 = () => {
  const { t } = useLocale();

  return (
    <Slide
      images={IMAGES}
      readMoreHref="/home"
      title={t.slides.biodegradable.title}
      bullets={[
        t.slides.biodegradable.bags,
        t.slides.biodegradable.bottles,
        t.slides.biodegradable.fishingLine,
      ]}
    />
  );
};

export default Main4;
