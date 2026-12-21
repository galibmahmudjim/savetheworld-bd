"use client";
import React, { useState } from "react";
import Image from "next/image";
import "../../home.css";
import { IoArrowBack } from "react-icons/io5";
import Link from "next/link";
import We from "./We";
import PlasticComprises from "./Mission";
import Join from "./Join";
import { BsSignIntersection, BsSignIntersectionY } from "react-icons/bs";
import GlobalPlastic from "./GlobalPlastic";
import CovidPlastic from "./CovidPlastic";
import Mission from "./Mission";
import BackButton from "@/components/Back";
import SectionDeepLink from "@/components/SectionDeepLink";
import AccordionSection from "@/components/AccordionSection";

const Home = () => {
      const [openSection, setOpenSection] = useState(0);
      const Description = () => <p className="sub">Save The World, a plastic pollution awareness portal, has been developed as part of a research collaborative initiative between the University of Dhaka and East West University, Bangladesh. This portal is dedicated to creating awareness among people from all walks of life and industries about the detrimental effects of plastic pollution on the environment and to promoting sustainable solutions to reduce plastic waste. Plastic pollution poses a serious threat to the environment, wildlife, and human health, and contributes to global warming and climate change. Now, it is high time to take action to protect our Mother Earth from further plastic pollution.</p>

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
                                          <h1 className="  titled">Frequently Asked Questions(FAQs)  </h1>
                                          {/* <Description /> */}
                                    </div>
                                    <div className='contains mt-0'>

                                          <AccordionSection
                                                id="Home1idx"
                                                index={1}
                                                label="Our Missions"
                                                openSection={openSection}
                                                onToggle={setOpenSection}
                                          >
                                                < Mission />
                                          </AccordionSection>

                                          <AccordionSection
                                                id="Home2idx"
                                                index={2}
                                                label="Who we are?"
                                                openSection={openSection}
                                                onToggle={setOpenSection}
                                          >
                                                <We />
                                          </AccordionSection>
                                          <AccordionSection
                                                id="Home3idx"
                                                index={3}
                                                label="Want to join us?"
                                                openSection={openSection}
                                                onToggle={setOpenSection}
                                          >
                                                <Join />
                                          </AccordionSection>
                                          <AccordionSection
                                                id="Home4idx"
                                                index={4}
                                                label="Upcoming Events"
                                                openSection={openSection}
                                                onToggle={setOpenSection}
                                          />
                                          <AccordionSection
                                                id="Home5idx"
                                                index={5}
                                                label="Want to be a part of the survey?"
                                                openSection={openSection}
                                                onToggle={setOpenSection}
                                          />
                                          <AccordionSection
                                                id="Home6idx"
                                                index={6}
                                                label="Willing to pay/ donate to save the earth?"
                                                openSection={openSection}
                                                onToggle={setOpenSection}
                                          />
                                    </div>




                              </div>
                        </div>

                  </div >
            </div >

      );
}


export default Home;
