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
import Main8 from "./(components)/Main8";
import Main9 from "./(components)/Main9";
import Main10 from "./(components)/Main10";
import Main11 from "./(components)/Main11";
import Main12 from "./(components)/Main12";

const SLIDES = [
  HomeMain,
  Main2,
  Main3,
  Main4,
  Main5,
  Main6,
  Main7,
  Main8,
  Main9,
  Main10,
  Main11,
  Main12,
] as const;

const Main: React.FC = () => (
  <div className="w-full flex-1 flex flex-col justify-center items-center px-[6%] pb-6">
    <SlideDeck slides={SLIDES} label="Plastic pollution overview" />
  </div>
);

export default Main;
