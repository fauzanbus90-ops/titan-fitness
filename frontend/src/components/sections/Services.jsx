import React from "react";
import { Link } from "react-router-dom";
import { SERVICES } from "@/data/content";
import * as Icons from "lucide-react";
import { Button } from "@/components/ui/button";
import { ArrowUpRight, ArrowRight } from "lucide-react";

export default function Services({ preview = false, limit }) {
  const items = limit ? SERVICES.slice(0, limit) : SERVICES;
  return (
    <section id="services" data-testid="section-services" className="py-24 lg:py-32 bg-titan-surface border-y border-white/10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-8 mb-14 reveal">
          <div>
            <div className="text-[11px] tracking-[0.3em] uppercase text-titan-red mb-4">/ Our Services</div>
            <h2 className="font-display text-5xl sm:text-6xl lg:text-7xl uppercase leading-none text-white">
              Everything You Need <br /> To <span className="text-titan-red">Win</span>.
            </h2>
          </div>
          <p className="lg:max-w-md text-white/65 text-base">
            From your first squat to your first physique show — we have the program, the coach, and the
            environment to get you there.
          </p>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-px bg-white/10 reveal">
          {items.map((s) => {
            const Icon = Icons[s.icon] || Icons.Dumbbell;
            return (
              <div key={s.title} data-testid={`service-card-${s.title.replace(/\s+/g, "-").toLowerCase()}`}
                   className="group bg-titan-bg p-8 lg:p-10 hover:bg-titan-elev transition-colors">
                <div className="flex items-start justify-between">
                  <div className="h-14 w-14 bg-titan-red/10 border border-titan-red/30 flex items-center justify-center">
                    <Icon size={26} className="text-titan-red" strokeWidth={1.5} />
                  </div>
                  <ArrowUpRight size={22} className="text-white/40 group-hover:text-titan-red transition-colors" />
                </div>
                <h3 className="mt-6 font-display text-2xl uppercase tracking-wide text-white">{s.title}</h3>
                <ul className="mt-4 space-y-2">
                  {s.items.map((it) => (
                    <li key={it} className="text-sm text-white/70 flex gap-3">
                      <span className="text-titan-red">▸</span>{it}
                    </li>
                  ))}
                </ul>
              </div>
            );
          })}
        </div>

        <div className="mt-14 text-center reveal">
          {preview ? (
            <Button asChild data-testid="services-cta-learnmore" className="rounded-none bg-titan-red hover:bg-titan-redhover text-white font-bold uppercase tracking-widest h-12 px-8">
              <Link to="/services" className="inline-flex items-center gap-2">Explore All Services <ArrowRight size={16} /></Link>
            </Button>
          ) : (
            <Button asChild data-testid="services-cta" className="rounded-none bg-titan-red hover:bg-titan-redhover text-white font-bold uppercase tracking-widest h-12 px-8">
              <Link to="/contact#trial">Get a Custom Program — Free</Link>
            </Button>
          )}
        </div>
      </div>
    </section>
  );
}
