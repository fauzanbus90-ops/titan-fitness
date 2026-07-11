import React from "react";
import { Link } from "react-router-dom";
import { PROGRAMS } from "@/data/content";
import { Button } from "@/components/ui/button";
import { ChevronRight } from "lucide-react";

export default function Programs() {
  return (
    <section
      id="programs"
      data-testid="section-programs"
      className="py-24 lg:py-32 bg-titan-bg"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="mb-14 flex flex-col lg:flex-row lg:items-end lg:justify-between gap-6 reveal">
          <div>
            <div className="text-[11px] tracking-[0.3em] uppercase text-titan-red mb-4">/ Transformation Programs</div>
            <h2 className="font-display text-5xl sm:text-6xl lg:text-7xl uppercase leading-none text-white">
              Programs That <span className="text-titan-red">Deliver.</span>
            </h2>
          </div>
          <p className="lg:max-w-md text-white/65">
            Structured programs with measurable check-ins. Not generic workouts — actual coached
            transformations built around your goal and timeline.
          </p>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3 reveal">
          {PROGRAMS.map((p) => (
            <div
              key={p.title}
              data-testid={`program-card-${p.title.replace(/\s+/g, "-").toLowerCase()}`}
              className="group relative h-[420px] overflow-hidden border border-white/10 hover:border-titan-red/60 transition-all cursor-pointer"
            >
              <img src={p.img} alt={p.title} className="absolute inset-0 w-full h-full object-cover grayscale group-hover:grayscale-0 group-hover:scale-110 transition-all duration-700" />
              <div className="absolute inset-0 bg-gradient-to-t from-black via-black/60 to-black/20" />
              <div className="absolute inset-0 p-6 flex flex-col justify-end">
                <div className="text-[10px] tracking-[0.25em] uppercase text-titan-red mb-2">{p.duration}</div>
                <h3 className="font-display text-2xl uppercase tracking-wide text-white">{p.title}</h3>
                <p className="mt-2 text-sm text-white/70">{p.focus}</p>
                <Link
                  to="/contact#trial"
                  className="mt-4 inline-flex items-center gap-1 text-xs uppercase tracking-[0.2em] text-white group-hover:text-titan-red transition-colors"
                >
                  Enroll <ChevronRight size={14} />
                </Link>
              </div>
            </div>
          ))}
        </div>

        <div className="mt-14 text-center reveal">
          <Button
            asChild
            data-testid="programs-cta"
            className="rounded-none bg-titan-red hover:bg-titan-redhover text-white font-bold uppercase tracking-widest h-12 px-8"
          >
            <Link to="/contact#trial">Start My Transformation</Link>
          </Button>
        </div>
      </div>
    </section>
  );
}
