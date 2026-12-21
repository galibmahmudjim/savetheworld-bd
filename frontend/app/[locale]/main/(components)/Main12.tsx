"use client";

import Slide from "@/components/slides/Slide";
import { useLocale } from "@/components/i18n/LocaleProvider";
import { IMAGE } from "@/lib/api";

const IMAGES = [{ id: IMAGE.slideRecyclingRoutes }];

const Main12 = () => {
  const { t } = useLocale();

  return (
    <Slide
      images={IMAGES}
      readMoreHref="/home"
      title={t.slides.recycling.title}
      lead={<p>{t.slides.recycling.body}</p>}
      bullets={[t.slides.recycling.wte, t.slides.recycling.plan]}
    />
  );
};

export default Main12;
