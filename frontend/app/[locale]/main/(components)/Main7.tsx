"use client";

import Slide from "@/components/slides/Slide";
import { useLocale } from "@/components/i18n/LocaleProvider";
import { IMAGE } from "@/lib/api";

const IMAGES = [
  { id: IMAGE.slideRiverChoked },
  { id: IMAGE.slideRiverbankAccumulation },
];

const Main7 = () => {
  const { t } = useLocale();

  return (
    <Slide images={IMAGES} readMoreHref="/home" title={t.slides.rivers.title}>
      <p className="slide__lead">{t.slides.rivers.body}</p>
    </Slide>
  );
};

export default Main7;
