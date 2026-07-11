import React, { useState } from "react";
import axios from "axios";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { BRAND } from "@/data/content";
import { Phone, Mail, MapPin, Clock } from "lucide-react";

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;

export default function Contact() {
  const [form, setForm] = useState({ name: "", phone: "", email: "", message: "" });
  const [loading, setLoading] = useState(false);

  const onSubmit = async (e) => {
    e.preventDefault();
    if (!form.name || !form.phone) {
      toast.error("Name and phone are required");
      return;
    }
    setLoading(true);
    try {
      await axios.post(`${API}/leads`, {
        ...form,
        source: "contact_form",
        landing_page: typeof window !== "undefined" ? window.location.pathname : "/",
      });
      toast.success("Thanks! We'll get back to you shortly.");
      setForm({ name: "", phone: "", email: "", message: "" });
    } catch (err) {
      toast.error("Submission failed. Please WhatsApp +91 9060925236.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <section
      id="contact"
      data-testid="section-contact"
      className="py-24 lg:py-32 bg-titan-surface border-t border-white/10"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid lg:grid-cols-12 gap-12">
          <div className="lg:col-span-5 reveal">
            <div className="text-[11px] tracking-[0.3em] uppercase text-titan-red mb-4">/ Contact Us</div>
            <h2 className="font-display text-5xl sm:text-6xl uppercase leading-none text-white">
              Visit Our <br /> <span className="text-titan-red">Andheri</span> Club.
            </h2>
            <p className="mt-6 text-white/70 max-w-md">
              Drop by, call, WhatsApp, or fill the form. Our team replies within an hour during business
              hours — usually faster.
            </p>

            <div className="mt-8 space-y-5">
              <div className="flex gap-4">
                <div className="h-11 w-11 bg-titan-red/10 border border-titan-red/30 flex items-center justify-center flex-shrink-0">
                  <MapPin size={18} className="text-titan-red" strokeWidth={1.5} />
                </div>
                <div>
                  <div className="text-[10px] tracking-[0.25em] uppercase text-white/55">Address</div>
                  <div className="text-white">{BRAND.address}</div>
                </div>
              </div>
              <a href={`tel:${BRAND.phone}`} className="flex gap-4 group">
                <div className="h-11 w-11 bg-titan-red/10 border border-titan-red/30 flex items-center justify-center flex-shrink-0">
                  <Phone size={18} className="text-titan-red" strokeWidth={1.5} />
                </div>
                <div>
                  <div className="text-[10px] tracking-[0.25em] uppercase text-white/55">Phone</div>
                  <div className="text-white group-hover:text-titan-red">{BRAND.phone}</div>
                </div>
              </a>
              <a href={`mailto:${BRAND.email}`} className="flex gap-4 group">
                <div className="h-11 w-11 bg-titan-red/10 border border-titan-red/30 flex items-center justify-center flex-shrink-0">
                  <Mail size={18} className="text-titan-red" strokeWidth={1.5} />
                </div>
                <div>
                  <div className="text-[10px] tracking-[0.25em] uppercase text-white/55">Email</div>
                  <div className="text-white group-hover:text-titan-red">{BRAND.email}</div>
                </div>
              </a>
              <div className="flex gap-4">
                <div className="h-11 w-11 bg-titan-red/10 border border-titan-red/30 flex items-center justify-center flex-shrink-0">
                  <Clock size={18} className="text-titan-red" strokeWidth={1.5} />
                </div>
                <div>
                  <div className="text-[10px] tracking-[0.25em] uppercase text-white/55">Hours</div>
                  {BRAND.hours.map((h) => (
                    <div key={h.day} className="text-sm text-white/85">
                      <span className="text-white/55">{h.day}:</span> {h.time}
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Map */}
            <div className="mt-8 border border-white/10 overflow-hidden">
              <iframe
                title="Titan Fitness Club Map"
                data-testid="contact-map"
                src="https://www.google.com/maps?q=Andheri+West+Mumbai&output=embed"
                className="w-full h-64 grayscale-[40%] invert-[5%]"
                loading="lazy"
              />
            </div>
          </div>

          <div className="lg:col-span-7 reveal">
            <form
              data-testid="contact-form"
              onSubmit={onSubmit}
              className="bg-titan-bg border border-white/10 p-7 sm:p-10"
            >
              <div className="font-display text-3xl uppercase tracking-wide text-white">Send Us A Message</div>
              <p className="text-white/55 text-sm mt-2">Membership queries, corporate plans, careers — write to us.</p>
              <div className="mt-7 grid sm:grid-cols-2 gap-5">
                <div>
                  <Label htmlFor="cf-name" className="text-[11px] tracking-[0.25em] uppercase text-white/70">Name *</Label>
                  <Input id="cf-name" data-testid="contact-input-name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="mt-2 rounded-none bg-titan-surface border-white/15 text-white h-12 focus-visible:ring-titan-red" />
                </div>
                <div>
                  <Label htmlFor="cf-phone" className="text-[11px] tracking-[0.25em] uppercase text-white/70">Phone *</Label>
                  <Input id="cf-phone" data-testid="contact-input-phone" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} className="mt-2 rounded-none bg-titan-surface border-white/15 text-white h-12 focus-visible:ring-titan-red" />
                </div>
                <div className="sm:col-span-2">
                  <Label htmlFor="cf-email" className="text-[11px] tracking-[0.25em] uppercase text-white/70">Email</Label>
                  <Input id="cf-email" data-testid="contact-input-email" type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} className="mt-2 rounded-none bg-titan-surface border-white/15 text-white h-12 focus-visible:ring-titan-red" />
                </div>
                <div className="sm:col-span-2">
                  <Label htmlFor="cf-msg" className="text-[11px] tracking-[0.25em] uppercase text-white/70">Message</Label>
                  <Textarea id="cf-msg" data-testid="contact-input-message" rows={5} value={form.message} onChange={(e) => setForm({ ...form, message: e.target.value })} placeholder="Tell us how we can help..." className="mt-2 rounded-none bg-titan-surface border-white/15 text-white focus-visible:ring-titan-red" />
                </div>
              </div>
              <Button
                type="submit"
                disabled={loading}
                data-testid="contact-submit"
                className="mt-8 w-full rounded-none bg-titan-red hover:bg-titan-redhover text-white font-bold uppercase tracking-[0.2em] h-14"
              >
                {loading ? "Sending..." : "Send Message"}
              </Button>
            </form>
          </div>
        </div>
      </div>
    </section>
  );
}
