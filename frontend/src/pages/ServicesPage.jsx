import React from "react";
import PageHero from "@/components/PageHero";
import Services from "@/components/sections/Services";
import Programs from "@/components/sections/Programs";
import { FACILITY_IMAGES } from "@/data/content";

export default function ServicesPage() {
  return (
    <>
      <PageHero
        eyebrow="Our Services"
        title="Programs Built To"
        accent="Get You Results."
        subtitle="Personal training, weight loss, muscle gain, functional, cardio, group classes — every fitness path covered under one roof."
        image={FACILITY_IMAGES[0]}
        crumb="Services"
      />
      <Services />
      <Programs />
    </>
  );
}
