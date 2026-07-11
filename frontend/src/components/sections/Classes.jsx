import React from "react";
import { Link } from "react-router-dom";
import { CLASSES } from "@/data/content";

export default function Classes() {
  return (
    <section id="classes" data-testid="section-classes" className="py-24 lg:py-32 bg-titan-bg">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="mb-14 reveal">
          <div className="text-[11px] tracking-[0.3em] uppercase text-titan-red mb-4">/ Group Fitness Classes</div>
          <h2 className="font-display text-5xl sm:text-6xl lg:text-7xl uppercase leading-none text-white">
            Sweat <span className="text-titan-red">Together.</span>
            <br /> Grow Together.
          </h2>
          <p className="mt-6 text-white/65 max-w-2xl">
            10+ heart-pumping group classes every week. Beginner-friendly to elite-level. Included with
            Standard membership and above.
          </p>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3 reveal">
          {CLASSES.map((c) => (
            <Link
              key={c.name}
              to="/contact#trial"
              data-testid={`class-card-${c.name.replace(/\s+/g, "-").toLowerCase()}`}
              className="group relative h-44 sm:h-56 overflow-hidden border border-white/10 hover:border-titan-red/60 transition-all"
            >
              <img src={c.img} alt={c.name} className="absolute inset-0 w-full h-full object-cover grayscale group-hover:grayscale-0 group-hover:scale-110 transition-all duration-700" />
              <div className="absolute inset-0 bg-gradient-to-t from-black via-black/40 to-transparent" />
              <div className="absolute inset-0 p-4 flex flex-col justify-end">
                <div className="font-display text-2xl uppercase tracking-wide text-white group-hover:text-titan-red transition-colors">
                  {c.name}
                </div>
                <div className="text-[10px] tracking-[0.25em] uppercase text-white/60 mt-1">Group class</div>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
