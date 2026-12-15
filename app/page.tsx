import Nav from "@/components/Nav";
import HeroV2 from "@/components/HeroV2";
import Marquee from "@/components/Marquee";
import AboutV2 from "@/components/AboutV2";
import StackCards from "@/components/StackCards";
import Carousel from "@/components/Carousel";
import Gallery from "@/components/Gallery";
import Deck from "@/components/Deck";
import Icons from "@/components/Icons";
import SkillSet from "@/components/SkillSet";
import WhatIUse from "@/components/WhatIUse";
import Experience from "@/components/Experience";
import LocationArea from "@/components/LocationArea";
import Testimonials from "@/components/Testimonials";
import Steps from "@/components/Steps";
import Feedback from "@/components/Feedback";
import CircleCTA from "@/components/CircleCTA";
import Circuit from "@/components/Circuit";
import SectionTitleReveal from "@/components/SectionTitleReveal";
import ScrollToTop from "@/components/ScrollToTop";

export default function Home() {
  return (
    <>
      {/* Global animation and navigation helpers for the landing page. */}
      <SectionTitleReveal />
      <Nav />
      {/* Main portfolio story, work, expertise, and social-proof sections. */}
      <HeroV2 />
      <Marquee />
      <AboutV2 />
      <StackCards />
      <Carousel />
      <Gallery />
      <Deck />
      <Icons />
      <SkillSet />
      <WhatIUse />
      <Experience />
      <LocationArea />
      <Testimonials />
      <Steps />
      <Feedback />
      {/* Closing contact experience and footer utilities. */}
      <CircleCTA />
      <Circuit />
      <ScrollToTop />
    </>
  );
}
