"use client";

import SlideDeck from "@/components/slides/SlideDeck";
import "../main.css";
import HomeMain from "./HomeMain";

const SLIDES = [HomeMain] as const;

const Alternatives: React.FC = () => (
  <div className="kids-deck w-full flex-1 flex flex-col justify-center items-center px-[4%] pb-6">
    <SlideDeck slides={SLIDES} label="Plastic alternatives" />
  </div>
);

export default Alternatives;
