"use client";

import Slide from "@/components/slides/Slide";
import BarChart from "@/components/charts/BarChart";

/*
  Figures transcribed from the chart this slide used to show as a PNG
  (the "chart-production-by-country" image). Category order is kept from
  that chart, with "Others" last.

  Note: the bullets below cite China ~30%, Europe ~19% and North America 18%,
  while the chart names the United States at 19% and has no Europe row. Both
  came from the original slide; the discrepancy is in the source material.
*/
const PRODUCTION = [
  { label: "China", value: 30 },
  { label: "USA", value: 19 },
  { label: "India", value: 5 },
  { label: "Germany", value: 4 },
  { label: "Japan", value: 4 },
  { label: "Others", value: 38 },
];

const Main5 = () => (
  <Slide
    figure={
      <BarChart
        title="Plastic production by country"
        data={PRODUCTION}
        unit="%"
        note="Share of global plastic production."
      />
    }
    readMoreHref="/Home"
    title="Global Top Plastic Producers"
    bullets={[
      "China: ~30% of the world’s plastic demand",
      "Europe: ~19% of the world’s plastic demand",
      "North America: 18% of the world’s plastic demand",
    ]}
  />
);

export default Main5;
