import React from "react";
import { Link } from "react-router-dom";
import { WHY_CHOOSE } from "@/data/content";
import { Button } from "@/components/ui/button";

export default function WhyChoose() {
  return (
    <section
      id="why"
      data-testid="section-why"
      className="py-24 lg:py-32 bg-titan-bg"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="mb-14 reveal">
          <div className="text-[11px] tracking-[0.3em] uppercase text-titan-red mb-4">/ Why Titan Fitness Club</div>
          <h2 className="font-display text-5xl sm:text-6xl lg:text-7xl uppercase leading-none text-white max-w-4xl">
            10 Reasons Mumbai <br /> Trains At <span className="text-titan-red">Titan.</span>
          </h2>
        </div>

        <div className="grid md:grid-cols-2 gap-px bg-white/10 reveal">
          {WHY_CHOOSE.map((w, i) => (
            <div
              key={w.title}
              data-testid={`why-item-${i}`}
              className="bg-titan-bg p-8 lg:p-10 hover:bg-titan-elev transition-colors flex gap-6"
            >
              <div className="font-display text-5xl text-titan-red leading-none w-16 flex-shrink-0">
                {String(i + 1).padStart(2, "0")}
              </div>
              <div>
                <h3 className="font-display text-2xl uppercase tracking-wide text-white">{w.title}</h3>
                <p className="mt-2 text-sm text-white/70">{w.desc}</p>
              </div>
            </div>
          ))}
        </div>

        <div className="mt-14 text-center reveal">
          <Button asChild data-testid="why-cta" className="rounded-none bg-titan-red hover:bg-titan-redhover text-white font-bold uppercase tracking-widest h-12 px-8">
            <Link to="/contact#trial">Claim My Free Assessment</Link>
          </Button>
        </div>
      </div>
    </section>
  );
}
