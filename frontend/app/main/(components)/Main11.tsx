"use client";

import Slide from "@/components/slides/Slide";
import BarChart from "@/components/charts/BarChart";

/*
  Transcribed from the "chart-waste-management" image, which this slide used
  to show as a PNG. The original is still served by the API.

  Note: this chart ranks corporate polluters in Bangladesh, while the slide
  copy is about which countries carry the world's plastic burden. The pairing
  came from the original slide and looks like a mismatch worth re-checking.
*/
const POLLUTERS = [
  { label: "Coca-Cola", value: 20.7 },
  { label: "PepsiCo", value: 15.5 },
  { label: "Pran-RFL group", value: 9.5 },
  { label: "Unilever", value: 6.4 },
  { label: "Partex Group", value: 5 },
];

const Main11 = () => (
  <Slide
    figure={
      <BarChart
        title="Top plastic polluters in Bangladesh"
        data={POLLUTERS}
        unit="%"
        note="Share of branded plastic waste attributed to each company."
      />
    }
    readMoreHref="/home"
    lead={
      <p>
        Primarily, middle-income and low-income countries suffer from the
        world&rsquo;s plastic burden
      </p>
    }
  />
);

export default Main11;
