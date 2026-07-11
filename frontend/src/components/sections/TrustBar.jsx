import React from "react";
import { TRUST_BADGES } from "@/data/content";
import { ShieldCheck } from "lucide-react";

export default function TrustBar() {
  const items = [...TRUST_BADGES, ...TRUST_BADGES];
  return (
    <section
      data-testid="section-trust"
      className="bg-titan-surface border-y border-white/10 py-4 overflow-hidden"
    >
      <div className="flex animate-marquee whitespace-nowrap">
        {items.map((b, i) => (
          <div
            key={i}
            className="inline-flex items-center gap-3 px-8 text-sm uppercase tracking-[0.22em] text-white/80"
          >
            <ShieldCheck size={16} className="text-titan-red" />
            {b.label}
            <span className="text-titan-red ml-6">/</span>
          </div>
        ))}
      </div>
    </section>
  );
}
