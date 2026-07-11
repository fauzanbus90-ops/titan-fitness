import React from "react";
import PageHero from "@/components/PageHero";
import FreeAssessment from "@/components/sections/FreeAssessment";
import Contact from "@/components/sections/Contact";
import { HERO_IMAGES } from "@/data/content";

export default function ContactPage() {
  return (
    <>
      <PageHero
        eyebrow="Get In Touch"
        title="Let's Build Your"
        accent="Best Body."
        subtitle="Book your free assessment, drop by Andheri West, or WhatsApp us. The team replies within the hour."
        image={HERO_IMAGES[0]}
        crumb="Contact"
      />
      <div id="trial"><FreeAssessment /></div>
      <Contact />
    </>
  );
}
