"use client";
import React, { useState } from "react";
import "../../home.css";
import GlobalPlastic from "./GlobalPlastic";
import PlasticBangladesh from "./PlasticBangladesh";
import PlasticIndust from "./PlasticIndust";
import PlasticIndustPoll from "./PlasticIndustPoll";
import BackButton from "@/components/Back";
import SectionDeepLink from "@/components/SectionDeepLink";
import AccordionSection from "@/components/AccordionSection";

const FactsFigs = () => {
      const [openSection, setOpenSection] = useState(0);
      const Description = () => <p className="sub">Many high-income countries generate high amounts of plastic waste but are either better at processing it or exporting it to other countries. Meanwhile, many of the middle-income and low-income countries that both demand plastics and receive bulk exports have yet to develop the infrastructure needed to process it.
      </p>

      // Suspense fallback while loading
      const loading = <div>Loading...</div>;

      return (


            <div className="HomeBody">
                  <SectionDeepLink idPrefix="Home" onResolve={setOpenSection} />
                  <div className=" box-container mt-[7vh] bg-[#fcfffc5f] ">
                        <div className='w-full h-full mb-8 '>
                              <div id="rightFigHome" className=" body " >
                                    <div className="back ">
                                          <BackButton />
                                    </div>
                                    <div className='Description'>
                                          <h1 className="  titled">Facts & Figures
                                          </h1>
                                          <Description />
                                    </div>
                                    <div className='contains'>

                                          <AccordionSection
                                                id="Home1idx"
                                                index={1}
                                                label="Global plastic waste generation"
                                                openSection={openSection}
                                                onToggle={setOpenSection}
                                          >
                                                <GlobalPlastic />
                                          </AccordionSection>

                                          <AccordionSection
                                                id="Home2idx"
                                                index={2}
                                                label="Plastic in Bangladesh Statistics"
                                                openSection={openSection}
                                                onToggle={setOpenSection}
                                          >
                                                <PlasticBangladesh />
                                          </AccordionSection>
                                          <AccordionSection
                                                id="Home3idx"
                                                index={3}
                                                label="Plastic Industries & Revenue (Industrial Impact)"
                                                openSection={openSection}
                                                onToggle={setOpenSection}
                                          >
                                                <PlasticIndust />
                                          </AccordionSection>
                                          <AccordionSection
                                                id="Home4idx"
                                                index={4}
                                                label="Plastic Industry & Pollution"
                                                openSection={openSection}
                                                onToggle={setOpenSection}
                                          >
                                                <PlasticIndustPoll />
                                          </AccordionSection>

                                    </div>




                              </div>
                        </div>

                  </div >
            </div >

      );
}


export default FactsFigs;
