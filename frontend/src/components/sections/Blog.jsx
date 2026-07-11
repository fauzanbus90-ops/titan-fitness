import React from "react";
import { BLOG } from "@/data/content";
import { ArrowUpRight, Clock } from "lucide-react";

export default function Blog() {
  return (
    <section
      id="blog"
      data-testid="section-blog"
      className="py-24 lg:py-32 bg-titan-bg"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col lg:flex-row lg:items-end lg:justify-between mb-12 gap-6 reveal">
          <div>
            <div className="text-[11px] tracking-[0.3em] uppercase text-titan-red mb-4">/ From The Titan Blog</div>
            <h2 className="font-display text-5xl sm:text-6xl lg:text-7xl uppercase leading-none text-white">
              Train Your <span className="text-titan-red">Mind.</span>
            </h2>
          </div>
          <p className="lg:max-w-md text-white/65 text-sm">
            Real coach-written articles on training, nutrition, and the mindset behind sustainable
            transformations.
          </p>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4 reveal">
          {BLOG.map((post, i) => (
            <a
              key={post.title}
              href="#"
              data-testid={`blog-card-${i}`}
              className="group bg-titan-surface border border-white/10 overflow-hidden hover:border-titan-red/60 transition-colors flex flex-col"
            >
              <div className="relative h-56 overflow-hidden">
                <img src={post.img} alt={post.title} className="absolute inset-0 w-full h-full object-cover grayscale group-hover:grayscale-0 group-hover:scale-110 transition-all duration-700" />
                <div className="absolute top-3 left-3 bg-black/80 text-titan-red text-[10px] tracking-[0.25em] uppercase px-3 py-1">
                  {post.category}
                </div>
              </div>
              <div className="p-6 flex flex-col flex-1">
                <div className="flex items-center gap-2 text-white/45 text-xs">
                  <Clock size={12} /> {post.read}
                </div>
                <h3 className="font-display text-xl sm:text-2xl uppercase tracking-wide text-white mt-3 group-hover:text-titan-red transition-colors">
                  {post.title}
                </h3>
                <p className="mt-3 text-sm text-white/65 flex-1">{post.excerpt}</p>
                <span className="mt-5 inline-flex items-center gap-2 text-xs uppercase tracking-[0.2em] text-white group-hover:text-titan-red">
                  Read article <ArrowUpRight size={14} />
                </span>
              </div>
            </a>
          ))}
        </div>
      </div>
    </section>
  );
}
