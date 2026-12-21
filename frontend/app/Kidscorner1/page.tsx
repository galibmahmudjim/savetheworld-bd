"use client";

import SlideDeck from "@/components/slides/SlideDeck";
import "./main.css";
import HomeMain from "./(components)/HomeMain";
import Main2 from "./(components)/Main2";
import Main3 from "./(components)/Main3";
import Main4 from "./(components)/Main4";
import Main5 from "./(components)/Main5";
import Main6 from "./(components)/Main6";
import Main7 from "./(components)/Main7";
import ShuddhoBatashVideo from "./(components)/ShuddhoBatashVideo";

/*
  Only slides 1-7 are published. Main8-Main12 exist in (components) but have
  never been rendered here; one of the old dead imports also bound Main11 to
  Main10's module. Add them to this list to publish them.
*/
const SLIDES = [
  HomeMain,
  ShuddhoBatashVideo,
  Main2,
  Main3,
  Main4,
  Main5,
  Main6,
  Main7,
] as const;

const KidsCorner: React.FC = () => (
  <div className="kids-deck w-full flex-1 flex flex-col justify-center items-center px-[4%] pb-6">
    <SlideDeck slides={SLIDES} label="Kids' Corner" />
  </div>
);

export default KidsCorner;
