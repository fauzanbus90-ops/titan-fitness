import React from "react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Star, ChevronRight, Play } from "lucide-react";
import { BRAND, HERO_IMAGES } from "@/data/content";

export default function Hero() {
  return (
    <section id="top" data-testid="section-hero" className="relative min-h-[100vh] flex items-end overflow-hidden">
      <img src={HERO_IMAGES[0]} alt="Titan Fitness Club gym floor" className="absolute inset-0 w-full h-full object-cover scale-105" />
      <div className="absolute inset-0 bg-gradient-to-t from-black via-black/80 to-black/30" />
      <div className="absolute inset-0 stripe-bg opacity-50" />

      <div className="relative z-10 w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-20 pt-32">
        <div className="grid lg:grid-cols-12 gap-10 items-end">
          <div className="lg:col-span-8 fade-up">
            <div className="inline-flex items-center gap-2 border border-white/15 px-4 py-2 mb-6">
              <Star size={14} className="text-titan-red fill-titan-red" />
              <span className="text-[11px] tracking-[0.3em] uppercase text-white/80">
                Mumbai's Premium Fitness Transformation Center
              </span>
            </div>

            <h1 data-testid="hero-headline" className="font-display text-6xl sm:text-7xl lg:text-[8.5rem] leading-none uppercase tracking-tight text-white">
              Transform Your <span className="text-titan-red">Body</span>
              <br />
              In <span className="text-titan-red">90</span> Days
            </h1>

            <p className="mt-8 text-base sm:text-lg text-white/75 max-w-2xl font-light">
              Join over <span className="text-white font-semibold">5,000 members</span> who have transformed
              their lives with {BRAND.name}'s expert coaching, advanced equipment, nutrition support, and
              proven fitness programs.
            </p>

            <div className="mt-10 flex flex-col sm:flex-row gap-4">
              <Button asChild data-testid="hero-cta-trial" className="rounded-none bg-titan-red hover:bg-titan-redhover text-white font-bold uppercase tracking-[0.2em] h-14 px-8 pulse-glow">
                <Link to="/contact#trial" className="inline-flex items-center gap-2">
                  Book Free Trial <ChevronRight size={18} />
                </Link>
              </Button>
              <Button asChild variant="outline" data-testid="hero-cta-trainer"
                      className="rounded-none border-2 border-white bg-transparent text-white hover:bg-white hover:text-black font-bold uppercase tracking-[0.2em] h-14 px-8">
                <a href={`tel:${BRAND.phone}`} className="inline-flex items-center gap-2">
                  <Play size={16} /> Talk To A Trainer
                </a>
              </Button>
            </div>
          </div>

          <div className="lg:col-span-4 grid grid-cols-2 gap-3 fade-up">
            {[
              { v: "5,000+", l: "Happy Members" },
              { v: "15+", l: "Certified Trainers" },
              { v: "10 Yrs", l: "Experience" },
              { v: "4.9 ★", l: "Google Rating" },
            ].map((s) => (
              <div key={s.l} data-testid={`hero-stat-${s.l.replace(/\s+/g, "-").toLowerCase()}`}
                   className="bg-black/55 backdrop-blur-md border border-white/10 p-5 hover:border-titan-red/60 transition-colors">
                <div className="font-display text-4xl text-titan-red leading-none">{s.v}</div>
                <div className="mt-2 text-[10px] tracking-[0.25em] uppercase text-white/70">{s.l}</div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
