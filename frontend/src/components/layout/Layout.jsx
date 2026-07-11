import React from "react";
import { useLocation } from "react-router-dom";
import Navbar from "@/components/sections/Navbar";
import Footer from "@/components/sections/Footer";
import WhatsAppFloat from "@/components/widgets/WhatsAppFloat";
import Chatbot from "@/components/widgets/Chatbot";

function ScrollToTop() {
  const { pathname } = useLocation();
  React.useEffect(() => {
    window.scrollTo({ top: 0, behavior: "instant" });
  }, [pathname]);
  return null;
}

/**
 * Reveal-on-scroll. CRITICAL: must re-attach the IntersectionObserver on every route
 * change because Layout stays mounted across SPA navigations — otherwise new
 * `.reveal` elements on a freshly-rendered page stay invisible (opacity:0).
 *
 * We also force-show any reveal element that is already inside the viewport on mount
 * (e.g. above-the-fold content), as a defensive fix in case IntersectionObserver
 * misbehaves under fast SPA navigation or instant scrollTo.
 */
function useReveal() {
  const { pathname } = useLocation();
  React.useEffect(() => {
    // Wait a tick so the new route's DOM is mounted.
    const raf = requestAnimationFrame(() => {
      const els = document.querySelectorAll(".reveal:not(.in-view)");
      if (!els.length) return;

      // Immediate fallback: mark anything that's already on-screen as in-view.
      const vh = window.innerHeight || document.documentElement.clientHeight;
      els.forEach((el) => {
        const rect = el.getBoundingClientRect();
        if (rect.top < vh * 0.92 && rect.bottom > 0) {
          el.classList.add("in-view");
        }
      });

      const remaining = document.querySelectorAll(".reveal:not(.in-view)");
      if (!remaining.length || !("IntersectionObserver" in window)) {
        // Nothing to observe, or no IO support — show everything.
        remaining.forEach((el) => el.classList.add("in-view"));
        return;
      }

      const io = new IntersectionObserver(
        (entries) => {
          entries.forEach((e) => {
            if (e.isIntersecting) {
              e.target.classList.add("in-view");
              io.unobserve(e.target);
            }
          });
        },
        { threshold: 0.08, rootMargin: "0px 0px -8% 0px" }
      );
      remaining.forEach((el) => io.observe(el));

      // Safety net: after 1.5s, force-show any stragglers (covers edge cases
      // like images loading after the observer fired).
      const safety = setTimeout(() => {
        document.querySelectorAll(".reveal:not(.in-view)").forEach((el) => {
          el.classList.add("in-view");
        });
      }, 1500);

      // Cleanup for THIS pathname
      return () => {
        io.disconnect();
        clearTimeout(safety);
      };
    });

    return () => cancelAnimationFrame(raf);
  }, [pathname]);
}

export default function Layout({ children }) {
  useReveal();
  return (
    <div className="App bg-titan-bg text-white min-h-screen font-body" data-testid="app-root">
      <ScrollToTop />
      <Navbar />
      <main>{children}</main>
      <Footer />
      <WhatsAppFloat />
      <Chatbot />
    </div>
  );
}
