"use client";

import Slide from "@/components/slides/Slide";
import { useLocale } from "@/components/i18n/LocaleProvider";
import { IMAGE } from "@/lib/api";

const IMAGES = [
  { id: IMAGE.logoFigureLarge },
  { id: IMAGE.slideClimateCollage },
];

const HomeMain = () => {
  const { t } = useLocale();

  return (
    <Slide
      images={IMAGES}
      priority
      readMoreHref="/home"
      title={t.slides.intro.title}
      lead={<p>{t.slides.intro.body}</p>}
    />
  );
};

export default HomeMain;
