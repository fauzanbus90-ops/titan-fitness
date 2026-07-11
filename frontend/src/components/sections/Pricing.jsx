import React from "react";
import { Link } from "react-router-dom";
import { PRICING } from "@/data/content";
import { Check } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function Pricing() {
  return (
    <section
      id="pricing"
      data-testid="section-pricing"
      className="py-24 lg:py-32 bg-titan-surface border-y border-white/10"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="mb-14 text-center reveal">
          <div className="text-[11px] tracking-[0.3em] uppercase text-titan-red mb-4">/ Membership Plans</div>
          <h2 className="font-display text-5xl sm:text-6xl lg:text-7xl uppercase leading-none text-white">
            Pick Your <span className="text-titan-red">Power.</span>
          </h2>
          <p className="mt-6 text-white/65 max-w-2xl mx-auto">
            No joining fees. Cancel anytime. Quarterly, half-yearly and annual plans get up to 30% off.
          </p>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-4 reveal">
          {PRICING.map((p) => (
            <div
              key={p.name}
              data-testid={`pricing-card-${p.name.toLowerCase()}`}
              className={`relative border p-8 flex flex-col ${
                p.highlight
                  ? "bg-titan-red border-titan-red"
                  : "bg-titan-bg border-white/10 hover:border-titan-red/50"
              } transition-colors`}
            >
              {p.highlight && (
                <div className="absolute -top-3 right-6 bg-black text-titan-red border border-titan-red text-[10px] tracking-[0.25em] uppercase px-3 py-1">
                  Most Popular
                </div>
              )}
              <div className={`text-[11px] tracking-[0.3em] uppercase ${p.highlight ? "text-white/90" : "text-titan-red"}`}>
                {p.name}
              </div>
              <h3 className={`font-display text-4xl uppercase mt-2 ${p.highlight ? "text-white" : "text-white"}`}>
                {p.tagline}
              </h3>
              <div className="mt-6 flex items-end gap-1">
                <span className="font-display text-6xl text-white leading-none">₹{p.price.toLocaleString("en-IN")}</span>
                <span className={`text-sm ${p.highlight ? "text-white/85" : "text-white/55"} pb-1`}>/{p.period}</span>
              </div>
              <ul className="mt-7 space-y-3 flex-1">
                {p.features.map((f) => (
                  <li key={f} className={`flex gap-3 text-sm ${p.highlight ? "text-white" : "text-white/80"}`}>
                    <span className={`h-5 w-5 flex-shrink-0 flex items-center justify-center ${
                      p.highlight ? "bg-white text-titan-red" : "bg-titan-red/15 border border-titan-red/40 text-titan-red"
                    }`}>
                      <Check size={12} />
                    </span>
                    {f}
                  </li>
                ))}
              </ul>
              <Button asChild data-testid={`pricing-cta-${p.name.toLowerCase()}`}
                className={`mt-8 rounded-none font-bold uppercase tracking-widest h-12 ${
                  p.highlight
                    ? "bg-black text-white hover:bg-white hover:text-titan-red"
                    : "bg-titan-red text-white hover:bg-titan-redhover"
                }`}>
                <Link to="/contact#trial">{p.cta}</Link>
              </Button>
            </div>
          ))}
        </div>

        <p className="mt-10 text-center text-white/55 text-sm">
          Not sure which plan suits you? <Link to="/contact#trial" className="text-titan-red underline underline-offset-4">Book a free assessment</Link> and we'll recommend the best fit.
        </p>
      </div>
    </section>
  );
}
