import React from "react";
import { TEAM } from "@/data/content";

export default function Team() {
  return (
    <section
      id="team"
      data-testid="section-team"
      className="py-24 lg:py-32 bg-titan-surface border-y border-white/10"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="mb-14 reveal">
          <div className="text-[11px] tracking-[0.3em] uppercase text-titan-red mb-4">/ Meet Our Expert Team</div>
          <h2 className="font-display text-5xl sm:text-6xl lg:text-7xl uppercase leading-none text-white">
            Coaches Who've <br /> <span className="text-titan-red">Been There.</span>
          </h2>
          <p className="mt-6 text-white/65 max-w-2xl">
            Internationally certified. Locally obsessed with your results. Every coach at Titan is
            handpicked, vetted, and continuously trained.
          </p>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3 reveal">
          {TEAM.map((t) => (
            <div
              key={t.name}
              data-testid={`trainer-card-${t.name.replace(/\s+/g, "-").toLowerCase()}`}
              className="group relative h-80 sm:h-96 overflow-hidden border border-white/10 hover:border-titan-red/60 transition-all"
            >
              <img src={t.img} alt={t.name} className="absolute inset-0 w-full h-full object-cover grayscale group-hover:grayscale-0 transition-all duration-500" />
              <div className="absolute inset-0 bg-gradient-to-t from-black via-black/40 to-transparent" />
              <div className="absolute inset-0 p-4 flex flex-col justify-end">
                <div className="text-[10px] tracking-[0.25em] uppercase text-titan-red">{t.experience}</div>
                <div className="font-display text-2xl uppercase tracking-wide text-white mt-1">{t.name}</div>
                <div className="text-xs text-white/65 mt-1">{t.role}</div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
