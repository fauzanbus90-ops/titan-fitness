import React, { useEffect, useState } from "react";
import { Link, NavLink, useLocation } from "react-router-dom";
import { Menu, X, Phone } from "lucide-react";
import { BRAND } from "@/data/content";
import { Button } from "@/components/ui/button";

const LINKS = [
  { label: "About", to: "/about" },
  { label: "Services", to: "/services" },
  { label: "Membership", to: "/membership" },
  { label: "Classes", to: "/classes" },
  { label: "Trainers", to: "/trainers" },
  { label: "Success", to: "/success" },
  { label: "FAQ", to: "/faq" },
  { label: "Contact", to: "/contact" },
];

export default function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const { pathname } = useLocation();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    window.addEventListener("scroll", onScroll);
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => { setOpen(false); }, [pathname]);

  return (
    <header
      data-testid="navbar"
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
        scrolled || pathname !== "/"
          ? "backdrop-blur-xl bg-black/85 border-b border-white/10"
          : "bg-transparent"
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-20">
          <Link to="/" data-testid="nav-logo" className="flex items-center gap-3 group">
            <div className="h-10 w-10 bg-titan-red flex items-center justify-center font-display text-2xl text-white">T</div>
            <div className="leading-none">
              <div className="font-display text-2xl tracking-wide text-white">TITAN</div>
              <div className="text-[10px] tracking-[0.3em] text-titan-gray uppercase">Fitness Club</div>
            </div>
          </Link>

          <nav className="hidden lg:flex items-center gap-6">
            {LINKS.map((l) => (
              <NavLink
                key={l.to}
                to={l.to}
                data-testid={`nav-link-${l.label.toLowerCase()}`}
                className={({ isActive }) =>
                  `text-xs uppercase tracking-[0.2em] transition-colors ${
                    isActive ? "text-titan-red" : "text-white/80 hover:text-titan-red"
                  }`
                }
              >
                {l.label}
              </NavLink>
            ))}
          </nav>

          <div className="hidden lg:flex items-center gap-3">
            <a
              href={`tel:${BRAND.phone}`}
              data-testid="nav-phone"
              className="flex items-center gap-2 text-sm text-white/80 hover:text-white"
            >
              <Phone size={16} className="text-titan-red" />
              {BRAND.phone}
            </a>
            <Button asChild data-testid="nav-cta-trial" className="rounded-none bg-titan-red hover:bg-titan-redhover text-white font-bold uppercase tracking-widest px-6 h-11">
              <Link to="/contact#trial">Book Free Trial</Link>
            </Button>
          </div>

          <button
            data-testid="nav-mobile-toggle"
            onClick={() => setOpen((o) => !o)}
            className="lg:hidden text-white p-2"
            aria-label="Toggle menu"
          >
            {open ? <X size={26} /> : <Menu size={26} />}
          </button>
        </div>
      </div>

      {open && (
        <div className="lg:hidden bg-black/95 backdrop-blur-xl border-t border-white/10" data-testid="nav-mobile-menu">
          <div className="max-w-7xl mx-auto px-4 py-6 flex flex-col gap-2">
            {LINKS.map((l) => (
              <NavLink
                key={l.to}
                to={l.to}
                onClick={() => setOpen(false)}
                data-testid={`nav-mobile-link-${l.label.toLowerCase()}`}
                className={({ isActive }) =>
                  `uppercase tracking-widest text-sm py-3 border-b border-white/5 ${
                    isActive ? "text-titan-red" : "text-white/90"
                  }`
                }
              >
                {l.label}
              </NavLink>
            ))}
            <Button asChild data-testid="nav-mobile-cta-trial" className="mt-3 rounded-none bg-titan-red hover:bg-titan-redhover text-white font-bold uppercase tracking-widest">
              <Link to="/contact#trial">Book Free Trial</Link>
            </Button>
          </div>
        </div>
      )}
    </header>
  );
}
