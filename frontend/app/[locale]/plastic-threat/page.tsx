"use client";
import React, { useState } from "react";
import "../../home.css";
import Effectenv from "./Effectenv";
import Airpollution from "./Airpoll";
import Soilpoll from "./Soilpoll";
import Marinepollution from "./Marinepollution";
import Humanhealth from "./Humanhealth";
import Climatechange from "./Climatechange";
import Social from "./Social";
import Econ from "./Econ";
import BackButton from "@/components/Back";
import SectionDeepLink from "@/components/SectionDeepLink";
import AccordionSection from "@/components/AccordionSection";

const PlasticThreat = () => {
      const [openSection, setOpenSection] = useState(0);
      const Description = () => <p className="sub">Plastic pollution is a serious threat to the environment, wildlife, and human health. It is estimated that by 2050, there will be more plastic in the ocean than fish. Plastic waste not only harms marine life and pollutes our waterways but also affects human health and contributes to global warming and climate change. According to the United Nations Environment Program (UNEP), Plastic Pollution is one of the most emerging environmental problems in oceans.</p>

      // Suspense fallback while loading
      const loading = <div>Loading...</div>;

      return (


            <div className="HomeBody">
                  <SectionDeepLink idPrefix="Home" onResolve={setOpenSection} />
                  <div className=" box-container mt-[7vh] bg-[#fcfffc5f] ">
                        <div className='w-full h-full mb-8'>
                              <div id="rightFigHome" className=" body " >
                                    <div className="back ">
                                          <BackButton />
                                    </div>
                                    <div className='Description'>
                                          <h1 className="  titled">Plastic Threat</h1>
                                          <Description />
                                    </div>
                                    <div className='contains'>

                                          <AccordionSection
                                                id="Home1idx"
                                                index={1}
                                                label="Effect on Environment"
                                                openSection={openSection}
                                                onToggle={setOpenSection}
                                          >
                                                <Effectenv />
                                          </AccordionSection>

                                          <AccordionSection
                                                id="Home2idx"
                                                index={2}
                                                label="Air Pollution"
                                                openSection={openSection}
                                                onToggle={setOpenSection}
                                          >
                                                <Airpollution />
                                          </AccordionSection>
                                          <AccordionSection
                                                id="Home3idx"
                                                index={3}
                                                label="Soil Pollution"
                                                openSection={openSection}
                                                onToggle={setOpenSection}
                                          >
                                                <Soilpoll />
                                          </AccordionSection>
                                          <AccordionSection
                                                id="Home4idx"
                                                index={4}
                                                label="Marine Pollution"
                                                openSection={openSection}
                                                onToggle={setOpenSection}
                                          >
                                                <Marinepollution />
                                          </AccordionSection>
                                          <AccordionSection
                                                id="Home5idx"
                                                index={5}
                                                label="Human Health"
                                                openSection={openSection}
                                                onToggle={setOpenSection}
                                          >
                                                <Humanhealth />
                                          </AccordionSection>
                                          <AccordionSection
                                                id="Home6idx"
                                                index={6}
                                                label="Climate Change"
                                                openSection={openSection}
                                                onToggle={setOpenSection}
                                          >
                                                <Climatechange />
                                          </AccordionSection>
                                          <AccordionSection
                                                id="Home7idx"
                                                index={7}
                                                label="Social Impact"
                                                openSection={openSection}
                                                onToggle={setOpenSection}
                                          >
                                                <Social />
                                          </AccordionSection>
                                          <AccordionSection
                                                id="Home8idx"
                                                index={8}
                                                label="Economic Burden"
                                                openSection={openSection}
                                                onToggle={setOpenSection}
                                          >
                                                <Econ />
                                          </AccordionSection>
                                    </div>




                              </div>
                        </div>

                  </div >
            </div >

      );
}


export default PlasticThreat;
