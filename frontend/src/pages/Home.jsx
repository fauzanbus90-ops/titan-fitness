import React from "react";
import Hero from "@/components/sections/Hero";
import TrustBar from "@/components/sections/TrustBar";
import About from "@/components/sections/About";
import Services from "@/components/sections/Services";
import WhyChoose from "@/components/sections/WhyChoose";
import Testimonials from "@/components/sections/Testimonials";
import SuccessStories from "@/components/sections/SuccessStories";
import FAQ from "@/components/sections/FAQ";
import FreeAssessment from "@/components/sections/FreeAssessment";
import Contact from "@/components/sections/Contact";

export default function Home() {
  return (
    <>
      <Hero />
      <TrustBar />
      <About preview />
      <Services preview limit={6} />
      <WhyChoose />
      <Testimonials preview limit={6} />
      <SuccessStories preview limit={3} />
      <FAQ preview limit={6} />
      <FreeAssessment />
      <Contact />
    </>
  );
}
