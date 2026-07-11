import React from "react";
import { Link } from "react-router-dom";
import { FAQS } from "@/data/content";
import {
  Accordion, AccordionContent, AccordionItem, AccordionTrigger,
} from "@/components/ui/accordion";
import { Button } from "@/components/ui/button";
import { ArrowRight } from "lucide-react";

export default function FAQ({ preview = false, limit }) {
  const items = limit ? FAQS.slice(0, limit) : FAQS;
  return (
    <section id="faq" data-testid="section-faq" className="py-24 lg:py-32 bg-titan-surface border-y border-white/10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid lg:grid-cols-12 gap-12">
        <div className="lg:col-span-4 reveal">
          <div className="text-[11px] tracking-[0.3em] uppercase text-titan-red mb-4">/ Frequently Asked Questions</div>
          <h2 className="font-display text-5xl sm:text-6xl uppercase leading-none text-white">
            Got <br /> <span className="text-titan-red">Questions?</span>
          </h2>
          <p className="mt-6 text-white/65 text-sm">
            Everything you need to know — pricing, timings, trainers, cancellation. Still stuck?
            WhatsApp us anytime at +91 9060925236.
          </p>
          <div className="mt-7 flex flex-col sm:flex-row gap-3">
            <Button asChild data-testid="faq-cta" className="rounded-none bg-titan-red hover:bg-titan-redhover text-white font-bold uppercase tracking-widest h-12 px-7">
              <Link to="/contact#trial">Book Free Trial</Link>
            </Button>
            {preview && (
              <Button asChild variant="outline" data-testid="faq-cta-learnmore"
                      className="rounded-none border-white/20 bg-transparent text-white hover:bg-white hover:text-black uppercase tracking-widest h-12 px-7">
                <Link to="/faq" className="inline-flex items-center gap-2">All FAQs <ArrowRight size={14} /></Link>
              </Button>
            )}
          </div>
        </div>

        <div className="lg:col-span-8 reveal">
          <Accordion type="single" collapsible className="space-y-2" data-testid="faq-accordion">
            {items.map((f, i) => (
              <AccordionItem key={i} value={`item-${i}`} data-testid={`faq-item-${i}`}
                             className="border border-white/10 bg-titan-bg px-5">
                <AccordionTrigger className="text-left text-white hover:text-titan-red text-base font-semibold py-5 [&[data-state=open]]:text-titan-red">
                  <span className="flex gap-4">
                    <span className="font-display text-titan-red text-lg leading-none pt-1">{String(i + 1).padStart(2, "0")}</span>
                    {f.q}
                  </span>
                </AccordionTrigger>
                <AccordionContent className="text-white/70 text-sm pb-5 pl-10 pr-2 leading-relaxed">
                  {f.a}
                </AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </div>
      </div>
    </section>
  );
}
