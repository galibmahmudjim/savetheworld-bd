"use client";

import Slide from "@/components/slides/Slide";
import BarChart from "@/components/charts/BarChart";

/*
  Transcribed from the "chart-waste-generation" image, which this slide used
  to show as a PNG. The original is still served by the API.

  That chart was a pie. Four shares read more precisely as ranked bars: a pie
  asks the eye to compare angles, and the two small slices (10% and 5%) were
  near-indistinguishable in it.

  Note: this chart is about where plastic industries sit in Bangladesh, while
  the slide copy is about global awareness. The pairing came from the original
  slide and looks like a mismatch worth re-checking.
*/
const LOCATIONS = [
  { label: "Dhaka", value: 65 },
  { label: "Chittagong", value: 20 },
  { label: "Narayanganj", value: 10 },
  { label: "Other cities", value: 5 },
];

const Main10 = () => (
  <Slide
    figure={
      <BarChart
        title="Plastic industry locations in Bangladesh"
        data={LOCATIONS}
        unit="%"
        note="Share of the country’s plastic industries by location."
      />
    }
    readMoreHref="/home"
    title="Global Action Against Plastic Pollution"
  >
    <p className="slide__lead">
      People throughout the world and our country are not aware of the
      consequences of plastic pollution. We have to become more aware and create
      more awareness around us as much as we can so that we can save our
      environment from plastic pollution and for a better future for the next
      generation
    </p>
  </Slide>
);

export default Main10;
