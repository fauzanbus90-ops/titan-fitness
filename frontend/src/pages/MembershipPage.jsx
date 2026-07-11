import React from "react";
import PageHero from "@/components/PageHero";
import Pricing from "@/components/sections/Pricing";
import FAQ from "@/components/sections/FAQ";
import { FACILITY_IMAGES } from "@/data/content";

export default function MembershipPage() {
  return (
    <>
      <PageHero
        eyebrow="Membership Plans"
        title="Plans That"
        accent="Match Your Ambition."
        subtitle="Four straightforward tiers. No joining fees. Cancel anytime. Quarterly, half-yearly and annual options unlock up to 30% off."
        image={FACILITY_IMAGES[2]}
        crumb="Membership"
      />
      <Pricing />
      <FAQ preview limit={8} />
    </>
  );
}
