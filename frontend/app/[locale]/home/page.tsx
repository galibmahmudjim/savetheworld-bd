"use client";
import React, { useState } from "react";
import Image from "next/image";
import "../../home.css";
import { IoArrowBack } from "react-icons/io5";
import Link from "next/link";
import AboutPlastic from "./aboutPlastic";
import PlasticComprises from "./PlasticComprises";
import PlasticComprisesBangla from "./PlasticComprisesBangla";
import LifePlastics from "./LifePlastics";
import { BsSignIntersection, BsSignIntersectionY } from "react-icons/bs";
import GlobalPlastic from "./GlobalPlastic";
import CovidPlastic from "./CovidPlastic";
import BackButton from "@/components/Back";
import AboutPlasticBangla from "./aboutPlasticBangla";
import LifePlasticsBangla from "./LifePlasticsBangla";
import GlobalPlasticBangla from "./GlobalPlasticBangla";
import CovidPlasticBangla from "./CovidPlasticBangla";
import SectionDeepLink from "@/components/SectionDeepLink";
import AccordionSection from "@/components/AccordionSection";
import { useLanguage } from "@/components/LanguageProvider";

const HomeBangla = () => {
      const [openSection, setOpenSection] = useState(0);
      const Description = () => <p className="sub mt-10 kalpurush">সেভ দ্য ওয়ার্ল্ড, বাংলাদেশ হল একটি প্লাস্টিক দূষণ সচেতনতা পোর্টাল যা ঢাকা বিশ্ববিদ্যালয় এবং ইস্ট ওয়েস্ট ইউনিভার্সিটি, বাংলাদেশের মধ্যে একটি গবেষণা সহযোগিতামূলক উদ্যোগের অংশ হিসেবে তৈরি করা হয়েছে। এই পোর্টালটি পরিবেশের উপর প্লাস্টিক দূষণের ক্ষতিকারক প্রভাব সম্পর্কে এবং প্লাস্টিক বর্জ্য কমাতে টেকসই সমাধান প্রচার করার জন্য সকল স্তরের এবং শিল্পের মানুষের মধ্যে সচেতনতা তৈরি করার জন্য নিবেদিত। প্লাস্টিক দূষণ পরিবেশ, বন্যপ্রাণী এবং মানব স্বাস্থ্যের জন্য একটি গুরুতর হুমকি সৃষ্টি করে এবং গ্লোবাল ওয়ার্মিং এবং জলবায়ু পরিবর্তনে অবদান রাখে। আমাদের মাতৃভূমিকে আরও প্লাস্টিক দূষণ থেকে রক্ষা করার জন্য পদক্ষেপ নেওয়ার সময় এখনই।</p>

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
                                          <div className="  titled kalpurush">বাংলাদেশ | সেভ দ্য ওয়ার্ল্ড</div>
                                          <Description />
                                    </div>
                                    <div className='contains'>

                                          <AccordionSection
                                                id="Home1idx"
                                                index={1}
                                                label="প্লাস্টিক"
                                                openSection={openSection}
                                                onToggle={setOpenSection}
                                                className="kalpurush"
                                          >
                                                <AboutPlasticBangla />
                                          </AccordionSection>

                                          <AccordionSection
                                                id="Home2idx"
                                                index={2}
                                                label="প্লাস্টিক বর্জ্য"
                                                openSection={openSection}
                                                onToggle={setOpenSection}
                                          >
                                                <PlasticComprisesBangla />
                                          </AccordionSection>
                                          <AccordionSection
                                                id="Home3idx"
                                                index={3}
                                                label="প্লাস্টিকের জীবনকাল"
                                                openSection={openSection}
                                                onToggle={setOpenSection}
                                          >
                                                <LifePlasticsBangla />
                                          </AccordionSection>
                                          <AccordionSection
                                                id="Home4idx"
                                                index={4}
                                                label="বিশ্বব্যাপী শীর্ষ প্লাস্টিক উৎপাদকঃ"
                                                openSection={openSection}
                                                onToggle={setOpenSection}
                                          >
                                                <GlobalPlasticBangla />
                                          </AccordionSection>
                                          <AccordionSection
                                                id="Home5idx"
                                                index={5}
                                                label="কোভিড-১৯ এবং প্লাস্টিকঃ"
                                                openSection={openSection}
                                                onToggle={setOpenSection}
                                          >
                                                <CovidPlasticBangla />
                                          </AccordionSection>
                                    </div>




                              </div>
                        </div>

                  </div >
            </div >

      );
}
const Home = () => {
      const [openSection, setOpenSection] = useState(0);
      // Shared with the header's language switcher, so picking a language in the
      // header now actually re-renders this page instead of only writing to
      // localStorage and navigating away to /Main.
      const { language } = useLanguage();




      const Description = () => <p className="sub mt-10">Save The World, a plastic pollution awareness portal, has been developed as part of a research collaborative initiative between the University of Dhaka and East West University, Bangladesh. This portal is dedicated to creating awareness among people from all walks of life and industries about the detrimental effects of plastic pollution on the environment and to promoting sustainable solutions to reduce plastic waste. Plastic pollution poses a serious threat to the environment, wildlife, and human health, and contributes to global warming and climate change. Now, it is high time to take action to protect our Mother Earth from further plastic pollution.</p>

      // Suspense fallback while loading
      const loading = <div>Loading...</div>;

      return (


            <>            {
                  language === 'bangla' ? <HomeBangla /> : <div className="HomeBody">
                              <SectionDeepLink idPrefix="Home" onResolve={setOpenSection} />

                        <div className=" box-container mt-[7vh] bg-[#fcfffc5f] ">
                              <div className='w-full h-full mb-8 '>
                                    <div id="rightFigHome" className=" body " >

                                          <div className="back ">
                                                <BackButton />
                                          </div>
                                          <div className='Description'>
                                                <div className="  titled">Bangladesh | Save The World </div>
                                                <Description />
                                          </div>
                                          <div className='contains'>

                                                <AccordionSection
                                                id="Home1idx"
                                                index={1}
                                                label="About Plastics"
                                                openSection={openSection}
                                                onToggle={setOpenSection}
                                          >
                                                <AboutPlastic />
                                          </AccordionSection>

                                                <AccordionSection
                                                id="Home2idx"
                                                index={2}
                                                label="Plastic wastes"
                                                openSection={openSection}
                                                onToggle={setOpenSection}
                                          >
                                                <PlasticComprises />
                                          </AccordionSection>
                                                <AccordionSection
                                                id="Home3idx"
                                                index={3}
                                                label="Life of plastics"
                                                openSection={openSection}
                                                onToggle={setOpenSection}
                                          >
                                                <LifePlastics />
                                          </AccordionSection>
                                                <AccordionSection
                                                id="Home4idx"
                                                index={4}
                                                label="Global Top Plastic Producers"
                                                openSection={openSection}
                                                onToggle={setOpenSection}
                                          >
                                                <GlobalPlastic />
                                          </AccordionSection>
                                                <AccordionSection
                                                id="Home5idx"
                                                index={5}
                                                label="COVID-19 & Plastic"
                                                openSection={openSection}
                                                onToggle={setOpenSection}
                                          >
                                                <CovidPlastic />
                                          </AccordionSection>
                                          </div>




                                    </div>
                              </div>

                        </div >
                  </div >
            }
            </>
      );
}


export default Home;
