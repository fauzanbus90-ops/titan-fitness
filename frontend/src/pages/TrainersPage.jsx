import React from "react";
import PageHero from "@/components/PageHero";
import Team from "@/components/sections/Team";
import { TEAM } from "@/data/content";

export default function TrainersPage() {
  return (
    <>
      <PageHero
        eyebrow="Meet The Coaches"
        title="Trainers Who"
        accent="Make You Better."
        subtitle="Internationally certified. Locally obsessed with your results. Every coach at Titan is handpicked, vetted, and continuously trained."
        image={TEAM[0].img}
        crumb="Trainers"
      />
      <Team />
    </>
  );
}
