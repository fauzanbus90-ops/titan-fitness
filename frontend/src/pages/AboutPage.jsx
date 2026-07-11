import React from "react";
import PageHero from "@/components/PageHero";
import About from "@/components/sections/About";
import WhyChoose from "@/components/sections/WhyChoose";
import { HERO_IMAGES } from "@/data/content";

export default function AboutPage() {
  return (
    <>
      <PageHero
        eyebrow="About Us"
        title="Built In Mumbai."
        accent="Built For You."
        subtitle="A decade of coaching, 1,000+ documented transformations, and a community that turns up — every morning at 5 AM."
        image={HERO_IMAGES[1]}
        crumb="About"
      />
      <About />
      <WhyChoose />
    </>
  );
}
