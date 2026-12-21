"use client";

import Slide from "@/components/slides/Slide";
import { useLocale } from "@/components/i18n/LocaleProvider";
import { IMAGE } from "@/lib/api";

const IMAGES = [
  { id: IMAGE.slideMicroplasticsMagnified },
  { id: IMAGE.slideMicroplasticsSample },
];

const Main8 = () => {
  const { t } = useLocale();

  return (
    <Slide
      images={IMAGES}
      readMoreHref="/home"
      title={t.slides.microplastics.title}
      bullets={[
        t.slides.microplastics.size,
        t.slides.microplastics.body,
        t.slides.microplastics.oceans,
      ]}
    />
  );
};

export default Main8;
