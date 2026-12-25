import { useEffect, useState } from "react";
import { Link, useLocation } from "@tanstack/react-router";
import { motion } from "framer-motion";
import {
  Award,
  GraduationCap,
  House,
  Layers,
  Mail,
  UserRound,
} from "lucide-react";
import { cn } from "@/lib/utils";

const ITEMS = [
  { to: "/", label: "Home", icon: House },
  { to: "/projects", label: "Work", icon: Layers },
  { to: "/certificates", label: "Awards", icon: Award },
  { to: "/education", label: "Study", icon: GraduationCap },
  { to: "/about", label: "About", icon: UserRound },
  { to: "/contact", label: "Contact", icon: Mail },
] as const;

function isActive(pathname: string, to: string) {
  if (to === "/") return pathname === "/";
  return pathname === to || pathname.startsWith(`${to}/`);
}

/**
 * Mobile-only floating bottom navigation.
 * Hides while scrolling down, returns on scroll-up; respects safe-area insets.
 * Hidden entirely on admin/dev surfaces.
 */
export function MobileBottomNav() {
  const pathname = useLocation({ select: (l) => l.pathname });
  const [hidden, setHidden] = useState(false);

  useEffect(() => {
    let lastY = window.scrollY;
    let ticking = false;
    const onScroll = () => {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(() => {
        const y = window.scrollY;
        setHidden(y > 160 && y > lastY + 6);
        if (y < lastY - 4 || y < 160) setHidden(false);
        lastY = y;
        ticking = false;
      });
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  if (
    pathname.startsWith("/admin") ||
    pathname.startsWith("/dev") ||
    !pathname
  ) {
    return null;
  }

  return (
    <motion.nav
      aria-label="Mobile navigation"
      initial={{ y: 96, opacity: 0 }}
      animate={hidden ? { y: 96, opacity: 0 } : { y: 0, opacity: 1 }}
      transition={{ type: "spring", stiffness: 380, damping: 34 }}
      className={cn(
        "fixed inset-x-3 z-[90] md:hidden",
        "bottom-[max(0.75rem,env(safe-area-inset-bottom))]",
        "pointer-events-none",
      )}
    >
      <div className="pointer-events-auto flex items-stretch justify-between rounded-full border border-border bg-card/85 p-1.5 shadow-2xl shadow-black/10 ring-1 ring-white/10 backdrop-blur-2xl dark:bg-black/60">
        {ITEMS.map((item) => {
          const active = isActive(pathname, item.to);
          const Icon = item.icon;
          return (
            <Link
              key={item.to}
              to={item.to}
              aria-current={active ? "page" : undefined}
              aria-label={item.label}
              className="relative flex min-h-12 flex-1 touch-manipulation flex-col items-center justify-center gap-0.5 rounded-full px-1 outline-none transition-transform duration-150 active:scale-90 focus-visible:ring-2 focus-visible:ring-primary"
            >
              {active && (
                <motion.span
                  layoutId="mobile-nav-pill"
                  transition={{ type: "spring", stiffness: 500, damping: 38 }}
                  className="absolute inset-0 rounded-full bg-foreground shadow-lg"
                />
              )}
              <Icon
                className={cn(
                  "relative z-10 h-5 w-5 transition-colors duration-200",
                  active ? "text-background" : "text-muted-foreground",
                )}
                strokeWidth={active ? 2.2 : 1.8}
              />
              <span
                className={cn(
                  "relative z-10 text-[9px] font-bold uppercase tracking-[0.14em] transition-colors duration-200",
                  active ? "text-background" : "text-muted-foreground/70",
                )}
              >
                {item.label}
              </span>
            </Link>
          );
        })}
      </div>
    </motion.nav>
  );
}
