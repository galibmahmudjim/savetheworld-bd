"use client";

import Slide from "@/components/slides/Slide";
import { useLocale } from "@/components/i18n/LocaleProvider";
import BarChart from "@/components/charts/BarChart";

/*
  Figures transcribed from the chart this slide used to show as a PNG.
  Category order is kept from that chart, with "Others" last.

  The bullets cite China ~30%, Europe ~19% and North America 18%, while the
  chart names the United States at 19% and has no Europe row. Both came from
  the original slide; the discrepancy is in the source material.

  Category labels stay in English in both locales: they are proper nouns, and
  the chart is read against the translated bullets beside it.
*/
const PRODUCTION = [
  { label: "China", value: 30 },
  { label: "USA", value: 19 },
  { label: "India", value: 5 },
  { label: "Germany", value: 4 },
  { label: "Japan", value: 4 },
  { label: "Others", value: 38 },
];

const Main5 = () => {
  const { t } = useLocale();

  return (
    <Slide
      figure={
        <BarChart
          title={t.slides.producers.chartTitle}
          data={PRODUCTION}
          unit="%"
          note={t.slides.producers.chartNote}
        />
      }
      readMoreHref="/home"
      title={t.slides.producers.title}
      bullets={[
        t.slides.producers.china,
        t.slides.producers.europe,
        t.slides.producers.northAmerica,
      ]}
    />
  );
};

export default Main5;
