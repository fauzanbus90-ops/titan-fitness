import React from "react";
import PageHero from "@/components/PageHero";
import Classes from "@/components/sections/Classes";
import Facilities from "@/components/sections/Facilities";
import { CLASSES } from "@/data/content";

export default function ClassesPage() {
  return (
    <>
      <PageHero
        eyebrow="Group Classes & Facilities"
        title="10+ Classes."
        accent="One Killer Floor."
        subtitle="From Zumba on Monday to bootcamp Saturday — find your tribe, get coached, and walk out drenched and smiling."
        image={CLASSES[0].img}
        crumb="Classes"
      />
      <Classes />
      <Facilities />
    </>
  );
}
