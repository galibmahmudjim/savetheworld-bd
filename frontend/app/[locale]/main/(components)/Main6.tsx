"use client";

import Slide from "@/components/slides/Slide";
import { useLocale } from "@/components/i18n/LocaleProvider";
import { IMAGE } from "@/lib/api";

const IMAGES = [{ id: IMAGE.slideCovidPpeWaste }];

const Main6 = () => {
  const { t } = useLocale();

  return (
    <Slide images={IMAGES} readMoreHref="/home" title={t.slides.covid.title}>
      <p className="slide__lead">{t.slides.covid.body}</p>
    </Slide>
  );
};

export default Main6;
