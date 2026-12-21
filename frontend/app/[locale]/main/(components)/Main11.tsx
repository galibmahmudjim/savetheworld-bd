"use client";

import Slide from "@/components/slides/Slide";
import { useLocale } from "@/components/i18n/LocaleProvider";
import BarChart from "@/components/charts/BarChart";

/*
  Transcribed from the chart this slide used to show as a PNG.

  This chart ranks corporate polluters in Bangladesh, while the slide copy is
  about which countries carry the world plastic burden. The pairing came from
  the original slide and looks like a mismatch worth re-checking.
*/
const POLLUTERS = [
  { label: "Coca-Cola", value: 20.7 },
  { label: "PepsiCo", value: 15.5 },
  { label: "Pran-RFL group", value: 9.5 },
  { label: "Unilever", value: 6.4 },
  { label: "Partex Group", value: 5 },
];

const Main11 = () => {
  const { t } = useLocale();

  return (
    <Slide
      figure={
        <BarChart
          title={t.slides.burden.chartTitle}
          data={POLLUTERS}
          unit="%"
          note={t.slides.burden.chartNote}
        />
      }
      readMoreHref="/home"
      lead={<p>{t.slides.burden.body}</p>}
    />
  );
};

export default Main11;
