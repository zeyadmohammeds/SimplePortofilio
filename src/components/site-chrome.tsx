import { Link, useLocation, useNavigate } from "@tanstack/react-router";
import { AnimatePresence, motion } from "framer-motion";
import { useApp } from "@/lib/mode-context";
import {
  ArrowUpRight,
  Code2,
  Github,
  Linkedin,
  Menu,
  Moon,
  Sparkles,
  Sun,
  User,
  X,
  ArrowRight,
} from "lucide-react";
import { useEffect, useState } from "react";
import { Magnetic } from "./ui/magnetic";
import { getLenis } from "@/lib/motion/gsap";

export const userNav = [
  { to: "/", label: "Home" },
  { to: "/projects", label: "Work" },
  { to: "/about", label: "About" },
  { to: "/education", label: "Education" },
  { to: "/certificates", label: "Certifications" },
  { to: "/contact", label: "Contact" },
] as const;

const devNav = [
  { to: "/dev", label: "Console" },
  { to: "/dev/architecture", label: "Architecture" },
] as const;

function ModeToggle({ className = "" }: { className?: string }) {
  const { mode, toggleMode } = useApp();
  const isDev = mode === "developer";

  return (
    <button
      onClick={toggleMode}
      className={`relative flex h-9 items-center rounded-full p-1 border border-border bg-card/50 backdrop-blur-md transition-all ${className}`}
      aria-label="Toggle mode"
    >
      <div className="relative z-10 flex w-[120px] items-center text-[11px] font-medium tracking-wide">
        <div className={`flex flex-1 items-center justify-center gap-1.5 transition-colors duration-300 ${!isDev ? "text-primary-foreground" : "text-muted-foreground"}`}>
          <User className="h-3 w-3" />
          User
        </div>
        <div className={`flex flex-1 items-center justify-center gap-1.5 transition-colors duration-300 ${isDev ? "text-primary-foreground" : "text-muted-foreground"}`}>
          <Code2 className="h-3 w-3" />
          Dev
        </div>
      </div>
      <motion.div
        layout
        transition={{ type: "spring", stiffness: 500, damping: 30 }}
        className="absolute top-1 bottom-1 w-[calc(50%-4px)] rounded-full bg-primary"
        style={{ left: isDev ? "calc(50%)" : "4px" }}
      />
    </button>
  );
}

export function SiteHeader() {
  const { mode, theme, toggleTheme, isAdmin } = useApp();
  const nav = mode === "user" ? userNav : devNav;
  const loc = useLocation();
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [headerHidden, setHeaderHidden] = useState(false);
  const [triggering, setTriggering] = useState(false);

  useEffect(() => setMobileOpen(false), [loc.pathname]);

  // Hide the floating header on scroll-down, bring it back on scroll-up.
  useEffect(() => {
    let lastY = window.scrollY;
    let ticking = false;
    const onScroll = () => {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(() => {
        const y = window.scrollY;
        if (!mobileOpen) {
          if (y > 180 && y > lastY + 6) setHeaderHidden(true);
          else if (y < lastY - 4 || y < 180) setHeaderHidden(false);
        } else {
          setHeaderHidden(false);
        }
        lastY = y;
        ticking = false;
      });
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [mobileOpen]);

  // Lock page scroll (native + Lenis) while the mobile sheet is open.
  useEffect(() => {
    const lenis = getLenis();
    if (mobileOpen) {
      document.body.style.overflow = "hidden";
      lenis?.stop();
    } else {
      document.body.style.overflow = "";
      lenis?.start();
    }
    return () => {
      document.body.style.overflow = "";
      lenis?.start();
    };
  }, [mobileOpen]);

  useEffect(() => {
    let keys = "";
    const handler = (event: KeyboardEvent) => {
      if (document.activeElement?.tagName === "INPUT" || document.activeElement?.tagName === "TEXTAREA") return;
      keys += event.key;
      if (keys.length > 5) keys = keys.slice(-5);
      if (keys.toLowerCase() === "zeyad") {
        setTriggering(true);
        window.setTimeout(() => {
          setTriggering(false);
          navigate({ to: isAdmin ? "/admin" : "/admin/login" });
        }, 1200);
        keys = "";
      }
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [isAdmin, navigate]);

  return (
    <>
      <AnimatePresence>
        {triggering && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[200] flex items-center justify-center bg-background/95 backdrop-blur-sm"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.96, y: 16 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              className="flex flex-col items-center text-center"
            >
              <div className="flex h-16 w-16 items-center justify-center rounded-full bg-primary text-primary-foreground shadow-lg shadow-primary/20">
                <Sparkles className="h-8 w-8" />
              </div>
              <p className="mt-6 font-sans text-sm font-medium tracking-widest text-primary">
                AUTHENTICATING
              </p>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <motion.header
        animate={{ y: headerHidden && !mobileOpen ? -110 : 0 }}
        transition={{ type: "spring", stiffness: 320, damping: 32 }}
        className="fixed inset-x-0 top-0 z-[100] flex justify-center py-4 pointer-events-none px-4 sm:py-6 lg:py-8"
      >
        <div className="flex items-center gap-1.5 rounded-full border border-border bg-card/40 px-2 py-2 shadow-2xl shadow-black/5 pointer-events-auto ring-1 ring-white/5 backdrop-blur-xl sm:gap-2 dark:bg-black/40">
          <Magnetic strength={0.3}>
            <Link to="/" aria-label="Home" className="flex h-10 w-10 touch-manipulation items-center justify-center rounded-full bg-foreground text-background transition-transform hover:scale-105 active:scale-95">
              <div className="font-display text-lg font-normal leading-none">ZM</div>
            </Link>
          </Magnetic>

          <nav className="hidden items-center gap-1 px-2 lg:flex" aria-label="Primary">
            {nav.map((item) => {
              const isParent = nav.some((other) => other.to !== item.to && other.to.startsWith(item.to + "/"));
              const active = isParent
                ? loc.pathname === item.to || loc.pathname === item.to + "/"
                : loc.pathname === item.to || (item.to !== "/" && loc.pathname.startsWith(item.to));
              return (
                <Link
                  key={item.to}
                  to={item.to}
                  aria-current={active ? "page" : undefined}
                  className={`relative flex min-h-11 touch-manipulation items-center rounded-full px-4 py-2 text-[13px] font-medium transition-all active:scale-95 xl:px-5 ${
                    active ? "bg-foreground text-background shadow-lg" : "text-muted-foreground hover:text-foreground hover:bg-muted/50"
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>

          <div className="flex items-center gap-1.5 ml-1">
            <ModeToggle className="hidden xl:flex" />
            <button
              onClick={toggleTheme}
              className="flex h-11 w-11 touch-manipulation items-center justify-center rounded-full bg-muted/50 text-foreground hover:bg-muted transition-all hover:scale-105 active:scale-90"
              aria-label={theme === "dark" ? "Switch to light theme" : "Switch to dark theme"}
            >
              <AnimatePresence mode="wait">
                <motion.div
                  key={theme}
                  initial={{ rotate: -90, opacity: 0, scale: 0.5 }}
                  animate={{ rotate: 0, opacity: 1, scale: 1 }}
                  exit={{ rotate: 90, opacity: 0, scale: 0.5 }}
                  transition={{ duration: 0.2 }}
                >
                  {theme === "dark" ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
                </motion.div>
              </AnimatePresence>
            </button>
            <button
              onClick={() => setMobileOpen((v) => !v)}
              aria-expanded={mobileOpen}
              aria-label={mobileOpen ? "Close menu" : "Open menu"}
              className="flex h-11 w-11 touch-manipulation items-center justify-center rounded-full bg-muted/50 text-foreground transition-all hover:bg-muted active:scale-90 lg:hidden"
            >
              <AnimatePresence mode="wait" initial={false}>
                <motion.span
                  key={mobileOpen ? "close" : "open"}
                  initial={{ rotate: -45, opacity: 0, scale: 0.7 }}
                  animate={{ rotate: 0, opacity: 1, scale: 1 }}
                  exit={{ rotate: 45, opacity: 0, scale: 0.7 }}
                  transition={{ duration: 0.18 }}
                  className="flex"
                >
                  {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
                </motion.span>
              </AnimatePresence>
            </button>
          </div>
        </div>
      </motion.header>

      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
            className="fixed inset-0 z-[99] flex flex-col bg-background/95 backdrop-blur-2xl lg:hidden"
            role="dialog"
            aria-modal="true"
            aria-label="Navigation menu"
          >
            <motion.div
              drag="y"
              dragConstraints={{ top: 0, bottom: 0 }}
              dragElastic={{ top: 0, bottom: 0.6 }}
              onDragEnd={(_, info) => {
                if (info.offset.y > 90 || info.velocity.y > 500) setMobileOpen(false);
              }}
              className="flex flex-1 touch-pan-x flex-col overflow-y-auto overscroll-contain px-6 pt-28 pb-[max(2rem,env(safe-area-inset-bottom))] sm:px-10"
            >
              <div className="mx-auto mb-10 h-1.5 w-12 shrink-0 rounded-full bg-border" aria-hidden />
              <span className="mb-8 block text-[10px] font-bold uppercase tracking-[0.4em] text-primary">
                Navigation
              </span>
              <nav className="flex flex-col" aria-label="Mobile">
                {nav.map((item, i) => {
                  const active =
                    loc.pathname === item.to ||
                    (item.to !== "/" && loc.pathname.startsWith(item.to));
                  return (
                    <motion.div
                      key={item.to}
                      initial={{ opacity: 0, y: 24 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: 12 }}
                      transition={{ delay: 0.05 + i * 0.06, duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
                    >
                      <Link
                        to={item.to}
                        onClick={() => setMobileOpen(false)}
                        aria-current={active ? "page" : undefined}
                        className="group flex min-h-14 touch-manipulation items-baseline gap-4 border-b border-border/60 py-4 transition-colors active:bg-muted/50"
                      >
                        <span className={`font-mono text-xs font-bold ${active ? "text-primary" : "text-muted-foreground/40"}`}>
                          {String(i + 1).padStart(2, "0")}
                        </span>
                        <span
                          className={`font-display text-4xl leading-none tracking-tight transition-all group-active:translate-x-1 sm:text-5xl ${
                            active ? "italic text-primary" : "text-foreground"
                          }`}
                        >
                          {item.label}
                        </span>
                        <ArrowUpRight
                          className={`ml-auto h-6 w-6 shrink-0 self-center ${active ? "text-primary" : "text-muted-foreground/30"}`}
                        />
                      </Link>
                    </motion.div>
                  );
                })}
              </nav>

              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                transition={{ delay: 0.15 + nav.length * 0.06, duration: 0.45 }}
                className="mt-auto pt-12"
              >
                <div className="flex items-center justify-between rounded-[2rem] border border-border bg-card/70 px-5 py-4">
                  <span className="text-sm font-medium text-muted-foreground">App Mode</span>
                  <ModeToggle />
                </div>
                <div className="mt-4 flex items-center gap-3">
                  <a
                    href="mailto:zeyad.shosha@outlook.com"
                    className="press flex h-12 flex-1 touch-manipulation items-center justify-center gap-2 rounded-full bg-foreground px-5 text-sm font-bold text-background"
                  >
                    Get in touch
                    <ArrowRight className="h-4 w-4" />
                  </a>
                  <a
                    href="https://github.com/zeyadmohammeds"
                    target="_blank"
                    rel="noreferrer"
                    aria-label="GitHub profile"
                    className="press flex h-12 w-12 touch-manipulation items-center justify-center rounded-full border border-border bg-card/70 text-foreground"
                  >
                    <Github className="h-5 w-5" />
                  </a>
                  <a
                    href="https://linkedin.com"
                    target="_blank"
                    rel="noreferrer"
                    aria-label="LinkedIn profile"
                    className="press flex h-12 w-12 touch-manipulation items-center justify-center rounded-full border border-border bg-card/70 text-foreground"
                  >
                    <Linkedin className="h-5 w-5" />
                  </a>
                </div>
                <p className="mt-6 text-center text-[10px] font-bold uppercase tracking-[0.3em] text-muted-foreground/50">
                  Cairo, EG — Available worldwide
                </p>
              </motion.div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}

export function SiteFooter() {
  const year = new Date().getFullYear();

  return (
    <footer className="relative mt-24 border-t border-border bg-background pt-24 pb-[calc(6.5rem+env(safe-area-inset-bottom))] sm:mt-40 sm:pt-32 md:pb-48 lg:pt-48">
      <div className="responsive-shell">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-20">
          <div className="max-w-2xl" data-reveal="up">
            <h2 className="font-display text-5xl sm:text-6xl md:text-8xl leading-[0.85] tracking-tight">
              Let's create <br /> something <span className="text-primary italic">impactful</span>.
            </h2>
            <div className="mt-16 flex flex-wrap gap-4">
              <Magnetic strength={0.2}>
                <a href="mailto:zeyad.shosha@outlook.com" className="h-14 flex items-center px-8 rounded-full bg-foreground text-background font-medium hover:scale-105 transition-transform shadow-xl shadow-black/10">
                  Get in touch
                </a>
              </Magnetic>
              <Magnetic strength={0.2}>
                <a href="https://github.com/zeyadmohammeds" target="_blank" className="h-14 flex items-center px-8 rounded-full border border-border font-medium hover:bg-muted transition-colors">
                  GitHub
                </a>
              </Magnetic>
            </div>
          </div>

          <div className="flex flex-col gap-10 min-w-[200px]">
            <div className="space-y-4">
              <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-muted-foreground">Navigation</span>
              <nav className="flex flex-col gap-3">
                {userNav.map((item) => (
                  <Link key={item.to} to={item.to} className="text-lg font-medium hover:text-primary transition-colors">
                    {item.label}
                  </Link>
                ))}
              </nav>
            </div>
          </div>
        </div>

        <div className="mt-40 pt-10 border-t border-border flex flex-col sm:flex-row justify-between items-center gap-6 text-[12px] font-medium text-muted-foreground uppercase tracking-widest">
          <p>© {year} Zeyad Mohammed</p>
          <div className="flex items-center gap-6">
            <span>Built with Intention</span>
            <div className="h-1 w-1 rounded-full bg-border" />
            <span>Cairo, EG</span>
          </div>
        </div>
      </div>
    </footer>
  );
}

