import React from "react";
import { Link } from "react-router-dom";
import { SUCCESS_STORIES } from "@/data/content";
import { TrendingUp, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function SuccessStories({ preview = false, limit }) {
  const items = limit ? SUCCESS_STORIES.slice(0, limit) : SUCCESS_STORIES;
  const cols = items.length >= 4 ? "lg:grid-cols-4" : items.length === 3 ? "lg:grid-cols-3" : "lg:grid-cols-2";
  return (
    <section id="success" data-testid="section-success" className="py-24 lg:py-32 bg-titan-bg">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="mb-14 reveal">
          <div className="text-[11px] tracking-[0.3em] uppercase text-titan-red mb-4">/ Success Stories</div>
          <h2 className="font-display text-5xl sm:text-6xl lg:text-7xl uppercase leading-none text-white">
            Real Members. <br /> Real <span className="text-titan-red">Results.</span>
          </h2>
          <p className="mt-6 text-white/65 max-w-2xl">
            1,000+ documented transformations. Here are just a few of the lives we've changed.
          </p>
        </div>

        <div className={`grid sm:grid-cols-2 ${cols} gap-4 reveal`}>
          {items.map((s) => (
            <div key={s.name} data-testid={`success-card-${s.name.replace(/\s+/g, "-").toLowerCase()}`}
                 className="relative bg-titan-surface border border-white/10 overflow-hidden hover:border-titan-red/60 transition-colors group">
              <div className="relative h-72 overflow-hidden">
                <img src={s.img} alt={s.name} className="absolute inset-0 w-full h-full object-cover grayscale group-hover:grayscale-0 group-hover:scale-110 transition-all duration-700" />
                <div className="absolute top-3 left-3 bg-titan-red text-white text-[10px] tracking-[0.25em] uppercase px-3 py-1 flex items-center gap-1">
                  <TrendingUp size={12} /> Transformation
                </div>
              </div>
              <div className="p-5">
                <div className="font-display text-2xl uppercase tracking-wide text-white">{s.name}</div>
                <div className="text-titan-red text-sm font-semibold mt-1">{s.result}</div>
                <div className="mt-3 text-xs text-white/55 uppercase tracking-widest">
                  {s.goal} · {s.duration}
                </div>
              </div>
            </div>
          ))}
        </div>

        <div className="mt-14 text-center reveal flex flex-col sm:flex-row gap-3 justify-center">
          {preview && (
            <Button asChild variant="outline" data-testid="success-cta-learnmore"
                    className="rounded-none border-white/20 bg-transparent text-white hover:bg-white hover:text-black uppercase tracking-widest h-12 px-8">
              <Link to="/success" className="inline-flex items-center gap-2">See All Stories <ArrowRight size={14} /></Link>
            </Button>
          )}
          <Button asChild data-testid="success-cta"
                  className="rounded-none bg-titan-red hover:bg-titan-redhover text-white font-bold uppercase tracking-widest h-12 px-8">
            <Link to="/contact#trial">You're Next — Start Free</Link>
          </Button>
        </div>
      </div>
    </section>
  );
}
