"use client";

import Slide from "@/components/slides/Slide";
import { useLocale } from "@/components/i18n/LocaleProvider";
import { IMAGE } from "@/lib/api";

const IMAGES = [{ id: IMAGE.slideBurningPlastic }];

const Main9 = () => {
  const { t } = useLocale();

  return (
    <Slide
      images={IMAGES}
      readMoreHref="/home"
      lead={<p>{t.slides.warming.body}</p>}
    />
  );
};

export default Main9;
