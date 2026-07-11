import React from "react";
import PageHero from "@/components/PageHero";
import SuccessStories from "@/components/sections/SuccessStories";
import Testimonials from "@/components/sections/Testimonials";
import { SUCCESS_STORIES } from "@/data/content";

export default function SuccessPage() {
  return (
    <>
      <PageHero
        eyebrow="Success Stories"
        title="1,000+ Lives."
        accent="One Roof."
        subtitle="Real members. Real numbers. Real transformations. Every one of these stories started with one phone call."
        image={SUCCESS_STORIES[0].img}
        crumb="Success Stories"
      />
      <SuccessStories />
      <Testimonials />
    </>
  );
}
