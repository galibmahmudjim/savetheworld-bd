"use client";

import Slide from "@/components/slides/Slide";
import { IMAGE } from "@/lib/api";

const IMAGES = [
  { id: IMAGE.slideRecyclingRoutes },
];

const Main12 = () => (
  <Slide
    images={IMAGES}
    readMoreHref="/Home"
    title="Recycling"
    lead={<p>Includes Waste to Energy (WtE) and waste to products.</p>}
    bullets={[
      "WtE: Almost 50% of total plastic waste will be curated by incineration by 2050",
      "Bangladesh government has a National Action Plan: for Reduce, Reuse and Recycle of plastic",
    ]}
  />
);

export default Main12;
