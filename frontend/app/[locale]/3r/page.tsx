"use client";
import React, { useState } from "react";
import Image from "next/image";
import "../../home.css";
import Reduce from "./Reduce";
import CountryBanned from "./CountryBanned";
import RR from "./RR";
import Plasticalt from "./Plsticalt";
import BD3r from "./BD3r";
import Sol from "./Sol";
import BackButton from "@/components/Back";
import SectionDeepLink from "@/components/SectionDeepLink";
import AccordionSection from "@/components/AccordionSection";

const Home = () => {
      const [openSection, setOpenSection] = useState(0);
      const Description = () => <p className="sub"></p>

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
                                          <div className="  titled">Reduce, Reuse, Recycle (3R) </div>
                                          {/* <div className="text-[30px] mt-10 font-bold  tex-[#212223] ">Reduce</div>
                                          <div className="sub mt-3">One of the main reasons behind plastic pollution is the lack of awareness. People throughout the world and our country are not aware of the consequences of plastic pollution. We have to become more aware and create more awareness around us as much as we can so that we can save our environment from plastic pollution and for a better future for the next generation.
                                          </div> */}
                                    </div>
                                    <div className='contains mt-0'>

                                          <AccordionSection
                                                id="Home1idx"
                                                index={1}
                                                label="Reduce"
                                                openSection={openSection}
                                                onToggle={setOpenSection}
                                          >
                                                <Reduce />
                                          </AccordionSection>

                                          <AccordionSection
                                                id="Home2idx"
                                                index={2}
                                                label="Countries banned plastic"
                                                openSection={openSection}
                                                onToggle={setOpenSection}
                                          >
                                                <CountryBanned />
                                          </AccordionSection>
                                          <AccordionSection
                                                id="Home3idx"
                                                index={3}
                                                label="Reuse & Recycle"
                                                openSection={openSection}
                                                onToggle={setOpenSection}
                                          >
                                                <RR />
                                          </AccordionSection>
                                          <AccordionSection
                                                id="Home4idx"
                                                index={4}
                                                label="Plastic Alternatives"
                                                openSection={openSection}
                                                onToggle={setOpenSection}
                                          >
                                                <Plasticalt />
                                          </AccordionSection>
                                          <AccordionSection
                                                id="Home5idx"
                                                index={5}
                                                label="Bangladesh 3R perspectives"
                                                openSection={openSection}
                                                onToggle={setOpenSection}
                                          >
                                                <BD3r />
                                          </AccordionSection>
                                          <AccordionSection
                                                id="Home6idx"
                                                index={6}
                                                label="Solutions to tackle plastic waste"
                                                openSection={openSection}
                                                onToggle={setOpenSection}
                                          >
                                                <Sol />
                                          </AccordionSection>
                                    </div>




                              </div>
                        </div>

                  </div >
            </div >

      );
}


export default Home;
