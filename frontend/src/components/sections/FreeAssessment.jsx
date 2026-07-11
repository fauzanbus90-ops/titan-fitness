import React, { useState } from "react";
import axios from "axios";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { ClipboardCheck, Activity, Target, Users, UtensilsCrossed, MapPin } from "lucide-react";

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;

const BENEFITS = [
  { icon: Activity, label: "Body Composition Analysis" },
  { icon: Target, label: "Goal Assessment" },
  { icon: Users, label: "Trainer Discussion" },
  { icon: ClipboardCheck, label: "Fitness Consultation" },
  { icon: UtensilsCrossed, label: "Nutrition Overview" },
  { icon: MapPin, label: "Full Gym Tour" },
];

const PROGRAM_OPTIONS = [
  "90-Day Weight Loss",
  "90-Day Muscle Gain",
  "6-Month Transformation",
  "Wedding Transformation",
  "Personal Training",
  "Group Classes",
  "Women Fitness Program",
  "Senior Fitness",
  "Not sure yet",
];

const TIME_OPTIONS = [
  "Early Morning (5–8 AM)",
  "Morning (8–11 AM)",
  "Afternoon (12–4 PM)",
  "Evening (5–8 PM)",
  "Late Evening (8–11 PM)",
];

export default function FreeAssessment() {
  const [form, setForm] = useState({
    name: "",
    phone: "",
    email: "",
    fitness_goal: "",
    preferred_time: "",
    interested_program: "",
  });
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
        source: "free_assessment_form",
        landing_page: typeof window !== "undefined" ? window.location.pathname : "/",
      });
      toast.success("Your free assessment is booked! We'll call you within 1 hour.");
      setForm({ name: "", phone: "", email: "", fitness_goal: "", preferred_time: "", interested_program: "" });
    } catch (err) {
      toast.error("Couldn't submit. Please WhatsApp us at +91 9060925236.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <section
      id="assessment"
      data-testid="section-assessment"
      className="py-24 lg:py-32 bg-titan-bg relative overflow-hidden"
    >
      <div className="absolute inset-0 stripe-bg opacity-40 pointer-events-none" />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative">
        <div className="grid lg:grid-cols-12 gap-12">
          <div className="lg:col-span-5 reveal">
            <div className="text-[11px] tracking-[0.3em] uppercase text-titan-red mb-4">/ Free Fitness Assessment</div>
            <h2 className="font-display text-5xl sm:text-6xl lg:text-7xl uppercase leading-none text-white">
              Your First <br /> Visit Is <span className="text-titan-red">Free.</span>
            </h2>
            <p className="mt-6 text-white/70 max-w-md">
              90 minutes. Zero pressure. A complete picture of where you are today and a clear plan for
              where you can be in 90 days.
            </p>

            <div className="mt-10 grid grid-cols-1 sm:grid-cols-2 gap-4">
              {BENEFITS.map((b) => (
                <div key={b.label} className="flex items-center gap-4 border border-white/10 p-4 bg-titan-surface">
                  <div className="h-10 w-10 bg-titan-red/10 border border-titan-red/30 flex items-center justify-center flex-shrink-0">
                    <b.icon size={18} className="text-titan-red" strokeWidth={1.5} />
                  </div>
                  <div className="text-sm text-white/85">{b.label}</div>
                </div>
              ))}
            </div>
          </div>

          <div className="lg:col-span-7 reveal">
            <form
              data-testid="assessment-form"
              onSubmit={onSubmit}
              className="bg-titan-surface border border-white/10 p-7 sm:p-10"
            >
              <div className="font-display text-3xl uppercase tracking-wide text-white">Book My Free Assessment</div>
              <p className="text-white/55 text-sm mt-2">We'll call you within 1 hour during business hours.</p>

              <div className="mt-7 grid sm:grid-cols-2 gap-5">
                <div>
                  <Label htmlFor="af-name" className="text-[11px] tracking-[0.25em] uppercase text-white/70">Name *</Label>
                  <Input
                    id="af-name"
                    data-testid="assessment-input-name"
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    placeholder="Your full name"
                    className="mt-2 rounded-none bg-titan-bg border-white/15 text-white h-12 focus-visible:ring-titan-red"
                  />
                </div>
                <div>
                  <Label htmlFor="af-phone" className="text-[11px] tracking-[0.25em] uppercase text-white/70">Phone *</Label>
                  <Input
                    id="af-phone"
                    data-testid="assessment-input-phone"
                    value={form.phone}
                    onChange={(e) => setForm({ ...form, phone: e.target.value })}
                    placeholder="+91 ..."
                    className="mt-2 rounded-none bg-titan-bg border-white/15 text-white h-12 focus-visible:ring-titan-red"
                  />
                </div>
                <div className="sm:col-span-2">
                  <Label htmlFor="af-email" className="text-[11px] tracking-[0.25em] uppercase text-white/70">Email</Label>
                  <Input
                    id="af-email"
                    data-testid="assessment-input-email"
                    type="email"
                    value={form.email}
                    onChange={(e) => setForm({ ...form, email: e.target.value })}
                    placeholder="you@example.com"
                    className="mt-2 rounded-none bg-titan-bg border-white/15 text-white h-12 focus-visible:ring-titan-red"
                  />
                </div>
                <div className="sm:col-span-2">
                  <Label htmlFor="af-goal" className="text-[11px] tracking-[0.25em] uppercase text-white/70">Fitness Goal</Label>
                  <Input
                    id="af-goal"
                    data-testid="assessment-input-goal"
                    value={form.fitness_goal}
                    onChange={(e) => setForm({ ...form, fitness_goal: e.target.value })}
                    placeholder="e.g. Lose 10kg, gain muscle, wedding prep..."
                    className="mt-2 rounded-none bg-titan-bg border-white/15 text-white h-12 focus-visible:ring-titan-red"
                  />
                </div>
                <div>
                  <Label className="text-[11px] tracking-[0.25em] uppercase text-white/70">Preferred Workout Time</Label>
                  <Select value={form.preferred_time} onValueChange={(v) => setForm({ ...form, preferred_time: v })}>
                    <SelectTrigger data-testid="assessment-select-time" className="mt-2 rounded-none bg-titan-bg border-white/15 text-white h-12">
                      <SelectValue placeholder="Select a time" />
                    </SelectTrigger>
                    <SelectContent className="bg-titan-surface border-white/10 text-white">
                      {TIME_OPTIONS.map((t) => (
                        <SelectItem key={t} value={t}>{t}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label className="text-[11px] tracking-[0.25em] uppercase text-white/70">Interested Program</Label>
                  <Select value={form.interested_program} onValueChange={(v) => setForm({ ...form, interested_program: v })}>
                    <SelectTrigger data-testid="assessment-select-program" className="mt-2 rounded-none bg-titan-bg border-white/15 text-white h-12">
                      <SelectValue placeholder="Select a program" />
                    </SelectTrigger>
                    <SelectContent className="bg-titan-surface border-white/10 text-white">
                      {PROGRAM_OPTIONS.map((p) => (
                        <SelectItem key={p} value={p}>{p}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <Button
                type="submit"
                disabled={loading}
                data-testid="assessment-submit"
                className="mt-8 w-full rounded-none bg-titan-red hover:bg-titan-redhover text-white font-bold uppercase tracking-[0.2em] h-14"
              >
                {loading ? "Booking..." : "Book My Free Assessment"}
              </Button>

              <p className="mt-4 text-xs text-white/45 text-center">
                By submitting, you agree to be contacted by {`Titan Fitness Club`} about your assessment.
              </p>
            </form>
          </div>
        </div>
      </div>
    </section>
  );
}
