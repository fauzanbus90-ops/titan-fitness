import React from "react";
import { Link } from "react-router-dom";
import { ChevronRight } from "lucide-react";

/**
 * Slim hero banner used on every interior page. Title + breadcrumb + dark image.
 */
export default function PageHero({ eyebrow, title, accent, subtitle, image, crumb }) {
  return (
    <section className="relative pt-32 pb-20 sm:pt-40 sm:pb-28 overflow-hidden border-b border-white/10">
      <img src={image} alt="" className="absolute inset-0 w-full h-full object-cover scale-110 opacity-60" />
      <div className="absolute inset-0 bg-gradient-to-t from-black via-black/85 to-black/30" />
      <div className="absolute inset-0 stripe-bg opacity-40" />
      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {eyebrow && (
          <div className="text-[11px] tracking-[0.3em] uppercase text-titan-red mb-4">/ {eyebrow}</div>
        )}
        <h1 className="font-display text-5xl sm:text-6xl lg:text-7xl uppercase leading-none text-white max-w-4xl">
          {title} {accent && <span className="text-titan-red">{accent}</span>}
        </h1>
        {subtitle && (
          <p className="mt-6 text-white/75 max-w-2xl text-base sm:text-lg font-light">{subtitle}</p>
        )}
        {crumb && (
          <nav className="mt-8 flex items-center gap-2 text-[11px] uppercase tracking-[0.25em] text-white/55">
            <Link to="/" className="hover:text-white">Home</Link>
            <ChevronRight size={12} />
            <span className="text-white/85">{crumb}</span>
          </nav>
        )}
      </div>
    </section>
  );
}
