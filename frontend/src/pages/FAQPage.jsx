import React from "react";
import PageHero from "@/components/PageHero";
import FAQ from "@/components/sections/FAQ";
import { HERO_IMAGES } from "@/data/content";

export default function FAQPage() {
  return (
    <>
      <PageHero
        eyebrow="FAQs"
        title="Everything"
        accent="You Need To Know."
        subtitle="Pricing, timings, trainers, programs, cancellation — answers to the 20 most common questions, straight from the front desk."
        image={HERO_IMAGES[0]}
        crumb="FAQ"
      />
      <FAQ />
    </>
  );
}
