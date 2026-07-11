import React from "react";
import { Link } from "react-router-dom";
import { TESTIMONIALS, BRAND } from "@/data/content";
import { Star, Quote, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function Testimonials({ preview = false, limit }) {
  const items = limit ? TESTIMONIALS.slice(0, limit) : TESTIMONIALS;
  return (
    <section id="testimonials" data-testid="section-testimonials" className="py-24 lg:py-32 bg-titan-surface border-y border-white/10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col lg:flex-row lg:items-end lg:justify-between mb-14 gap-6 reveal">
          <div>
            <div className="text-[11px] tracking-[0.3em] uppercase text-titan-red mb-4">/ Testimonials</div>
            <h2 className="font-display text-5xl sm:text-6xl lg:text-7xl uppercase leading-none text-white">
              {BRAND.reviews}+ Reviews. <br /> <span className="text-titan-red">{BRAND.rating} ★ Average.</span>
            </h2>
          </div>
          <div className="flex items-center gap-3 text-white/70">
            <div className="flex">
              {Array.from({ length: 5 }).map((_, i) => (
                <Star key={i} size={20} className="fill-titan-red text-titan-red" />
              ))}
            </div>
            <div className="text-sm">Verified Google reviews</div>
          </div>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4 reveal">
          {items.map((t, i) => (
            <div key={i} data-testid={`testimonial-card-${i}`}
                 className="relative bg-titan-bg border border-white/10 p-7 hover:border-titan-red/60 transition-colors">
              <Quote size={28} className="text-titan-red/40 absolute top-5 right-5" />
              <div className="flex gap-1 mb-4">
                {Array.from({ length: t.rating }).map((_, idx) => (
                  <Star key={idx} size={14} className="fill-titan-red text-titan-red" />
                ))}
              </div>
              <p className="text-white/85 text-sm leading-relaxed">"{t.text}"</p>
              <div className="mt-6 pt-5 border-t border-white/10 flex items-center justify-between">
                <div>
                  <div className="font-display text-xl text-white uppercase tracking-wide leading-none">{t.name}</div>
                  <div className="text-[10px] tracking-[0.25em] uppercase text-white/50 mt-1">{t.goal}</div>
                </div>
                <div className="text-titan-red font-bold text-sm">{t.result}</div>
              </div>
            </div>
          ))}
        </div>

        {preview && (
          <div className="mt-12 text-center reveal">
            <Button asChild data-testid="testimonials-cta-learnmore" className="rounded-none bg-titan-red hover:bg-titan-redhover text-white font-bold uppercase tracking-widest h-12 px-8">
              <Link to="/success" className="inline-flex items-center gap-2">Read All Stories <ArrowRight size={16} /></Link>
            </Button>
          </div>
        )}
      </div>
    </section>
  );
}
