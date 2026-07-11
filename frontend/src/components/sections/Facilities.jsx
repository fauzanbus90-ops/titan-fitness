import React from "react";
import { Link } from "react-router-dom";
import { FACILITIES, FACILITY_IMAGES } from "@/data/content";
import { Check } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function Facilities() {
  return (
    <section
      id="facilities"
      data-testid="section-facilities"
      className="py-24 lg:py-32 bg-titan-surface border-y border-white/10"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid lg:grid-cols-12 gap-12 items-start">
          <div className="lg:col-span-5 reveal">
            <div className="text-[11px] tracking-[0.3em] uppercase text-titan-red mb-4">/ Premium Facilities</div>
            <h2 className="font-display text-5xl sm:text-6xl lg:text-7xl uppercase leading-none text-white">
              Built For <br />
              <span className="text-titan-red">Real</span> Athletes.
            </h2>
            <p className="mt-6 text-white/70">
              Imported equipment, dedicated training zones, recovery facilities, and the small details that
              top international fitness brands sweat about.
            </p>
            <div className="mt-8 grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-3">
              {FACILITIES.map((f) => (
                <div
                  key={f}
                  data-testid={`facility-item-${f.replace(/\s+/g, "-").toLowerCase()}`}
                  className="flex items-center gap-3 text-white/85 text-sm"
                >
                  <span className="h-5 w-5 bg-titan-red/15 border border-titan-red/40 flex items-center justify-center flex-shrink-0">
                    <Check size={12} className="text-titan-red" />
                  </span>
                  {f}
                </div>
              ))}
            </div>
            <div className="mt-10">
              <Button asChild data-testid="facilities-cta" className="rounded-none bg-titan-red hover:bg-titan-redhover text-white font-bold uppercase tracking-widest h-12 px-8">
                <Link to="/contact#trial">Book a Free Tour</Link>
              </Button>
            </div>
          </div>

          <div className="lg:col-span-7 grid grid-cols-2 gap-3 reveal">
            <img src={FACILITY_IMAGES[0]} alt="Strength zone" className="w-full h-80 object-cover col-span-2" />
            <img src={FACILITY_IMAGES[1]} alt="Weights" className="w-full h-64 object-cover" />
            <img src={FACILITY_IMAGES[2]} alt="Dumbbells" className="w-full h-64 object-cover" />
          </div>
        </div>
      </div>
    </section>
  );
}
