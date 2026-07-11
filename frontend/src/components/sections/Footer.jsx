import React from "react";
import { Link } from "react-router-dom";
import { BRAND } from "@/data/content";
import { Instagram, Facebook, Youtube, Twitter, Phone, Mail, MapPin } from "lucide-react";

export default function Footer() {
  return (
    <footer data-testid="section-footer" className="bg-black border-t border-white/10 pt-20 pb-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid lg:grid-cols-12 gap-10">
          <div className="lg:col-span-5">
            <Link to="/" className="flex items-center gap-3">
              <div className="h-12 w-12 bg-titan-red flex items-center justify-center font-display text-3xl text-white">T</div>
              <div className="leading-none">
                <div className="font-display text-3xl tracking-wide text-white">TITAN</div>
                <div className="text-[10px] tracking-[0.3em] text-titan-gray uppercase">Fitness Club</div>
              </div>
            </Link>
            <p className="mt-6 text-white/65 max-w-md text-sm">
              {BRAND.tagline} Mumbai's most trusted fitness transformation center since {BRAND.founded}.
              Premium coaching, advanced equipment, real results.
            </p>
            <div className="mt-6 flex gap-3">
              {[
                { I: Instagram, href: BRAND.socials.instagram, label: "instagram" },
                { I: Facebook, href: BRAND.socials.facebook, label: "facebook" },
                { I: Youtube, href: BRAND.socials.youtube, label: "youtube" },
                { I: Twitter, href: BRAND.socials.twitter, label: "twitter" },
              ].map(({ I, href, label }) => (
                <a key={label} href={href} target="_blank" rel="noreferrer" data-testid={`footer-social-${label}`}
                   className="h-10 w-10 border border-white/15 flex items-center justify-center hover:bg-titan-red hover:border-titan-red transition-colors">
                  <I size={16} className="text-white" />
                </a>
              ))}
            </div>
          </div>

          <div className="lg:col-span-2">
            <div className="text-[10px] tracking-[0.3em] uppercase text-titan-red mb-5">/ Explore</div>
            <ul className="space-y-2 text-sm text-white/70">
              <li><Link to="/about" className="hover:text-white">About</Link></li>
              <li><Link to="/services" className="hover:text-white">Services</Link></li>
              <li><Link to="/membership" className="hover:text-white">Membership</Link></li>
              <li><Link to="/classes" className="hover:text-white">Classes</Link></li>
              <li><Link to="/trainers" className="hover:text-white">Trainers</Link></li>
            </ul>
          </div>

          <div className="lg:col-span-2">
            <div className="text-[10px] tracking-[0.3em] uppercase text-titan-red mb-5">/ Discover</div>
            <ul className="space-y-2 text-sm text-white/70">
              <li><Link to="/success" className="hover:text-white">Success Stories</Link></li>
              <li><Link to="/faq" className="hover:text-white">FAQ</Link></li>
              <li><Link to="/contact" className="hover:text-white">Contact</Link></li>
              <li><Link to="/contact#trial" className="hover:text-white">Book Free Trial</Link></li>
              <li><a href={BRAND.whatsapp} className="hover:text-white" target="_blank" rel="noreferrer">WhatsApp</a></li>
            </ul>
          </div>

          <div className="lg:col-span-3">
            <div className="text-[10px] tracking-[0.3em] uppercase text-titan-red mb-5">/ Contact</div>
            <ul className="space-y-3 text-sm text-white/80">
              <li className="flex gap-3"><MapPin size={16} className="text-titan-red flex-shrink-0 mt-0.5" /> {BRAND.address}</li>
              <li><a href={`tel:${BRAND.phone}`} className="flex gap-3 hover:text-white"><Phone size={16} className="text-titan-red mt-0.5" /> {BRAND.phone}</a></li>
              <li><a href={`mailto:${BRAND.email}`} className="flex gap-3 hover:text-white"><Mail size={16} className="text-titan-red mt-0.5" /> {BRAND.email}</a></li>
            </ul>
          </div>
        </div>

        <div className="mt-16 -mx-4 sm:-mx-6 lg:-mx-8 border-t border-white/10" />
        <div className="font-display text-[16vw] sm:text-[14vw] lg:text-[12vw] leading-[0.9] text-white/[0.04] uppercase tracking-tight select-none pointer-events-none mt-6">
          Titan Fitness
        </div>

        <div className="mt-2 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-white/45">
          <div>© {new Date().getFullYear()} {BRAND.name}. All rights reserved.</div>
          <div className="flex gap-5">
            <a href="#" data-testid="footer-link-privacy" className="hover:text-white">Privacy Policy</a>
            <a href="#" data-testid="footer-link-terms" className="hover:text-white">Terms & Conditions</a>
            <a href="#" data-testid="footer-link-refund" className="hover:text-white">Refund Policy</a>
          </div>
        </div>
      </div>
    </footer>
  );
}
