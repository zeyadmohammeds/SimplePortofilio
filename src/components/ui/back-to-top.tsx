import { useEffect, useState } from "react";
import { useLocation } from "@tanstack/react-router";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowUp } from "lucide-react";
import { getLenis } from "@/lib/motion/gsap";

/** Floating back-to-top, appears after scrolling; smooth-rides Lenis when present. */
export function BackToTop() {
  const pathname = useLocation({ select: (l) => l.pathname });
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const onScroll = () => setVisible(window.scrollY > 700);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [pathname]);

  if (pathname.startsWith("/admin") || pathname.startsWith("/dev")) return null;

  return (
    <AnimatePresence>
      {visible && (
        <motion.button
          type="button"
          aria-label="Back to top"
          initial={{ opacity: 0, y: 16, scale: 0.9 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 16, scale: 0.9 }}
          transition={{ type: "spring", stiffness: 420, damping: 30 }}
          whileTap={{ scale: 0.9 }}
          onClick={() => {
            const lenis = getLenis();
            if (lenis) lenis.scrollTo(0, { duration: 1.4 });
            else window.scrollTo({ top: 0, behavior: "smooth" });
          }}
          className="fixed right-4 bottom-24 z-[95] flex h-12 w-12 touch-manipulation items-center justify-center rounded-full border border-border bg-card/85 text-foreground shadow-2xl shadow-black/10 ring-1 ring-white/10 backdrop-blur-2xl transition-colors hover:bg-primary hover:text-primary-foreground focus-visible:ring-2 focus-visible:ring-primary sm:right-8 sm:bottom-8 dark:bg-black/60"
        >
          <ArrowUp className="h-5 w-5" />
        </motion.button>
      )}
    </AnimatePresence>
  );
}
