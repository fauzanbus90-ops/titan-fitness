import React from "react";
import axios from "axios";
import { BRAND } from "@/data/content";
import { MessageCircle } from "lucide-react";

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;

export default function WhatsAppFloat() {
  const onClick = () => {
    // Fire-and-forget click tracking — never blocks the redirect
    try {
      axios.post(`${API}/track/whatsapp-click`, {
        landing_page: typeof window !== "undefined" ? window.location.pathname : "/",
        referrer: typeof document !== "undefined" ? document.referrer : "",
        user_agent: typeof navigator !== "undefined" ? navigator.userAgent : "",
        intent: "floating_button",
      });
    } catch (_) {}
  };

  return (
    <a
      href={BRAND.whatsapp}
      target="_blank"
      rel="noreferrer"
      onClick={onClick}
      data-testid="whatsapp-float-button"
      className="fixed bottom-6 left-6 z-40 group"
      aria-label="WhatsApp Titan Fitness"
    >
      <span className="absolute inset-0 rounded-full bg-green-500 animate-ping opacity-30" />
      <span className="relative flex h-14 w-14 items-center justify-center rounded-full bg-[#25D366] shadow-xl shadow-green-900/40 hover:scale-105 transition-transform">
        <MessageCircle size={26} className="text-white" strokeWidth={2} />
      </span>
      <span className="hidden sm:block absolute left-16 top-1/2 -translate-y-1/2 bg-black/85 backdrop-blur-md border border-white/10 text-white text-xs uppercase tracking-widest px-3 py-2 whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity">
        Chat on WhatsApp
      </span>
    </a>
  );
}
