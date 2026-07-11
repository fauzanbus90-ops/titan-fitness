import React from "react";
import { Link } from "react-router-dom";
import { BRAND, ABOUT_STATS, HERO_IMAGES } from "@/data/content";
import { Button } from "@/components/ui/button";
import { ArrowRight } from "lucide-react";

export default function About({ preview = false }) {
  return (
    <section id="about" data-testid="section-about" className="relative py-24 lg:py-32 bg-titan-bg">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid lg:grid-cols-12 gap-12 lg:gap-20 items-center">
          <div className="lg:col-span-7 reveal">
            <div className="text-[11px] tracking-[0.3em] uppercase text-titan-red mb-5">/ About {BRAND.name}</div>
            <h2 className="font-display text-5xl sm:text-6xl lg:text-7xl uppercase leading-none text-white">
              We Build Bodies. <br /> We Build <span className="text-titan-red">Belief.</span>
            </h2>
            <p className="mt-7 text-white/75 text-lg max-w-2xl font-light">
              {BRAND.name} was founded in {BRAND.founded} with a single mission: help people become
              healthier, stronger, and more confident through world-class coaching, nutrition, and an
              unshakable community. Over a decade later, we've delivered more than 1,000 documented
              transformations.
            </p>
            {!preview && (
              <p className="mt-4 text-white/60 text-base max-w-2xl">
                From the first-time gym goer to the competing athlete — every member at Titan gets a plan
                built around their body, their schedule, and their goals.
              </p>
            )}

            <div className="mt-10 grid grid-cols-3 sm:grid-cols-5 gap-4">
              {ABOUT_STATS.map((s) => (
                <div key={s.label} data-testid={`about-stat-${s.label.replace(/\s+/g, "-").toLowerCase()}`}>
                  <div className="font-display text-4xl sm:text-5xl text-titan-red leading-none">{s.value}</div>
                  <div className="mt-2 text-[10px] tracking-[0.2em] uppercase text-white/55">{s.label}</div>
                </div>
              ))}
            </div>

            <div className="mt-10 flex flex-wrap gap-4">
              {preview ? (
                <>
                  <Button asChild data-testid="about-cta-learnmore" className="rounded-none bg-titan-red hover:bg-titan-redhover text-white font-bold uppercase tracking-widest h-12 px-7">
                    <Link to="/about" className="inline-flex items-center gap-2">Learn More <ArrowRight size={14} /></Link>
                  </Button>
                  <Button asChild variant="outline" data-testid="about-cta-trial"
                          className="rounded-none border-2 border-white/20 bg-transparent text-white hover:bg-white hover:text-black font-bold uppercase tracking-widest h-12 px-7">
                    <Link to="/contact#trial">Book Free Trial</Link>
                  </Button>
                </>
              ) : (
                <>
                  <Button asChild data-testid="about-cta-trial" className="rounded-none bg-titan-red hover:bg-titan-redhover text-white font-bold uppercase tracking-widest h-12 px-7">
                    <Link to="/contact#trial">Book Free Assessment</Link>
                  </Button>
                  <Button asChild variant="outline" data-testid="about-cta-tour"
                          className="rounded-none border-2 border-white/20 bg-transparent text-white hover:bg-white hover:text-black font-bold uppercase tracking-widest h-12 px-7">
                    <Link to="/classes">See Facilities</Link>
                  </Button>
                </>
              )}
            </div>
          </div>

          <div className="lg:col-span-5 reveal">
            <div className="relative">
              <img src={HERO_IMAGES[1]} alt="Inside Titan Fitness Club" className="w-full h-[520px] object-cover grayscale-[20%]" />
              <div className="absolute -bottom-6 -left-6 bg-titan-red text-white p-6 max-w-[260px] hidden sm:block">
                <div className="font-display text-5xl leading-none">{BRAND.rating}</div>
                <div className="mt-2 text-[11px] tracking-[0.25em] uppercase">
                  Google Rating · {BRAND.reviews}+ reviews
                </div>
              </div>
            </div>
          </div>
        </div>

        {!preview && (
          <div className="mt-24 grid md:grid-cols-2 gap-6 reveal">
            <div className="border border-white/10 bg-titan-surface p-8 lg:p-10 hover:border-titan-red/50 transition-colors">
              <div className="text-[11px] tracking-[0.3em] uppercase text-titan-red mb-3">/ Mission</div>
              <p className="text-white/85 text-lg leading-relaxed">
                To help people become healthier, stronger, and more confident through world-class fitness
                coaching, nutrition guidance, and supportive community programs.
              </p>
            </div>
            <div className="border border-white/10 bg-titan-surface p-8 lg:p-10 hover:border-titan-red/50 transition-colors">
              <div className="text-[11px] tracking-[0.3em] uppercase text-titan-red mb-3">/ Vision</div>
              <p className="text-white/85 text-lg leading-relaxed">
                To become Mumbai's most trusted fitness transformation center — known for results,
                integrity, and an unmatched member experience.
              </p>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
