"use client";

import Slide from "@/components/slides/Slide";
import { useLocale } from "@/components/i18n/LocaleProvider";
import BarChart from "@/components/charts/BarChart";

/*
  Transcribed from the pie chart this slide used to show as a PNG. Four shares
  read more precisely as ranked bars than as angles.

  This chart is about where plastic industries sit in Bangladesh, while the
  slide copy is about global awareness. The pairing came from the original
  slide and looks like a mismatch worth re-checking.
*/
const LOCATIONS = [
  { label: "Dhaka", value: 65 },
  { label: "Chittagong", value: 20 },
  { label: "Narayanganj", value: 10 },
  { label: "Other cities", value: 5 },
];

const Main10 = () => {
  const { t } = useLocale();

  return (
    <Slide
      figure={
        <BarChart
          title={t.slides.action.chartTitle}
          data={LOCATIONS}
          unit="%"
          note={t.slides.action.chartNote}
        />
      }
      readMoreHref="/home"
      title={t.slides.action.title}
    >
      <p className="slide__lead">{t.slides.action.body}</p>
    </Slide>
  );
};

export default Main10;
