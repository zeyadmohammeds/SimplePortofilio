import { useEffect, useRef } from "react";
import { useLocation } from "@tanstack/react-router";
import Lenis from "lenis";
import {
  gsap,
  ScrollTrigger,
  prefersReducedMotion,
  registerGsap,
  setLenis,
} from "@/lib/motion/gsap";

/**
 * Global scroll engine (mount once in the root):
 *  - Lenis smooth scrolling, driven by GSAP's ticker and synced to ScrollTrigger
 *  - Route changes reset scroll + re-attach triggers for the new page
 *  - Declarative triggers picked up from data attributes anywhere in the tree:
 *      [data-reveal]          fade/slide in on enter (variants: up|left|right|scale, [data-delay])
 *      [data-parallax="60"]   scrubbed y drift (px range)
 *      [data-progress]        inner bar scaleX 0→1 scrubbed through its section
 *      [data-count="120"]     animated number counter on enter
 *      [data-velocity-skew]   subtle skewX reacting to scroll velocity
 *  - Everything is skipped under prefers-reduced-motion (content stays visible).
 */
export function ScrollEngine() {
  const pathname = useLocation({ select: (l) => l.pathname });
  const lenisRef = useRef<Lenis | null>(null);
  const triggersRef = useRef<ScrollTrigger[]>([]);
  const progressBarRef = useRef<ScrollTrigger | null>(null);

  // ---- Lenis lifecycle (once) ----
  useEffect(() => {
    if (typeof window === "undefined" || prefersReducedMotion()) return;
    registerGsap();

    const lenis = new Lenis({
      autoRaf: false, // GSAP ticker drives the raf (per Lenis + GSAP docs)
      lerp: 0.1,
      smoothWheel: true,
      wheelMultiplier: 1,
      touchMultiplier: 1.4,
    });
    lenisRef.current = lenis;
    setLenis(lenis);

    lenis.on("scroll", ScrollTrigger.update);
    const raf = (time: number) => lenis.raf(time * 1000);
    gsap.ticker.add(raf);
    gsap.ticker.lagSmoothing(0);

    const onLoad = () => ScrollTrigger.refresh();
    window.addEventListener("load", onLoad);

    return () => {
      window.removeEventListener("load", onLoad);
      gsap.ticker.remove(raf);
      lenis.destroy();
      lenisRef.current = null;
      setLenis(null);
    };
  }, []);

  // ---- Global scroll-progress bar (driven by transform, no re-renders) ----
  useEffect(() => {
    if (typeof window === "undefined" || prefersReducedMotion()) return;
    registerGsap();
    const bar = document.getElementById("scroll-progress-bar");
    if (!bar) return;
    gsap.set(bar, { scaleX: 0, transformOrigin: "left center" });
    progressBarRef.current = ScrollTrigger.create({
      start: 0,
      end: "max",
      onUpdate: (self) => gsap.set(bar, { scaleX: self.progress }),
    });
    return () => {
      progressBarRef.current?.kill();
      progressBarRef.current = null;
    };
  }, []);

  // ---- Declarative setup, re-run on route change / app:reveal-refresh ----
  useEffect(() => {
    if (typeof window === "undefined" || prefersReducedMotion()) return;
    registerGsap();

    let cancelled = false;

    const killDeadTriggers = () => {
      triggersRef.current = triggersRef.current.filter((trigger) => {
        const el = trigger.trigger as Element | undefined;
        const alive = !el || document.contains(el);
        if (!alive) trigger.kill();
        return alive;
      });
    };

    const setup = () => {
      if (cancelled) return;
      killDeadTriggers();
      const doc = document;
      const track = (t: ScrollTrigger | undefined) => {
        if (t) triggersRef.current.push(t);
      };

      // Reveals
      doc.querySelectorAll<HTMLElement>("[data-reveal]:not([data-reveal-ready])").forEach((el) => {
        el.dataset.revealReady = "1";
        const variant = el.dataset.reveal || "up";
        const delay = parseFloat(el.dataset.delay || "0");
        const small = window.innerWidth < 768;
        const dist = small ? 24 : 40;
        const from: gsap.TweenVars =
          variant === "left"
            ? { autoAlpha: 0, x: -dist }
            : variant === "right"
              ? { autoAlpha: 0, x: dist }
              : variant === "scale"
                ? { autoAlpha: 0, y: dist * 0.6, scale: 0.96 }
                : { autoAlpha: 0, y: dist };
        track(
          gsap
            .fromTo(el, from, {
              autoAlpha: 1,
              x: 0,
              y: 0,
              scale: 1,
              duration: 1,
              delay,
              ease: "power3.out",
              overwrite: "auto",
              scrollTrigger: { trigger: el, start: "top 88%", once: true },
            })
            .scrollTrigger,
        );
      });

      // Parallax drift
      doc.querySelectorAll<HTMLElement>("[data-parallax]:not([data-parallax-ready])").forEach((el) => {
        el.dataset.parallaxReady = "1";
        const range = parseFloat(el.dataset.parallax || "60");
        track(
          gsap
            .fromTo(
              el,
              { y: -range / 2 },
              {
                y: range / 2,
                ease: "none",
                scrollTrigger: {
                  trigger: el,
                  start: "top bottom",
                  end: "bottom top",
                  scrub: 0.6,
                },
              },
            )
            .scrollTrigger,
        );
      });

      // Scrubbed progress bars (element scales on X through its closest section)
      doc.querySelectorAll<HTMLElement>("[data-progress]:not([data-progress-ready])").forEach((el) => {
        el.dataset.progressReady = "1";
        const target = parseFloat(el.dataset.progressValue || "1");
        gsap.set(el, { scaleX: 0, transformOrigin: "left center" });
        track(
          gsap
            .to(el, {
              scaleX: target,
              ease: "none",
              scrollTrigger: {
                trigger: el.closest("section") ?? el,
                start: "top 75%",
                end: "top 30%",
                scrub: 0.5,
              },
            })
            .scrollTrigger,
        );
      });

      // Animated counters
      doc.querySelectorAll<HTMLElement>("[data-count]:not([data-count-ready])").forEach((el) => {
        el.dataset.countReady = "1";
        const end = parseFloat(el.dataset.count || "0");
        const suffix = el.dataset.countSuffix || "";
        const obj = { value: 0 };
        track(
          gsap
            .to(obj, {
              value: end,
              duration: 1.4,
              ease: "power2.out",
              onUpdate: () => {
                el.textContent = `${Math.round(obj.value)}${suffix}`;
              },
              scrollTrigger: { trigger: el, start: "top 90%", once: true },
            })
            .scrollTrigger,
        );
      });

      // Velocity-reactive skew (marquees, media strips)
      doc.querySelectorAll<HTMLElement>("[data-velocity-skew]:not([data-velocity-ready])").forEach((el) => {
        el.dataset.velocityReady = "1";
        const proxy = { skew: 0 };
        const setter = gsap.quickSetter(el, "skewX", "deg") as (v: number) => void;
        const clamp = gsap.utils.clamp(-6, 6);
        track(
          ScrollTrigger.create({
            onUpdate: (self) => {
              const skew = clamp(self.getVelocity() / -320);
              if (Math.abs(skew) > Math.abs(proxy.skew)) {
                proxy.skew = skew;
                gsap.to(proxy, {
                  skew: 0,
                  duration: 0.9,
                  ease: "power3.out",
                  overwrite: true,
                  onUpdate: () => setter(proxy.skew),
                });
              }
            },
          }),
        );
      });

      ScrollTrigger.refresh();
    };

    const t1 = window.setTimeout(setup, 60);
    const t2 = window.setTimeout(setup, 350);
    window.addEventListener("app:reveal-refresh", setup);

    return () => {
      cancelled = true;
      window.clearTimeout(t1);
      window.clearTimeout(t2);
      window.removeEventListener("app:reveal-refresh", setup);
    };
  }, [pathname]);

  // ---- Reset scroll on navigation (after first paint of the new page) ----
  useEffect(() => {
    if (typeof window === "undefined") return;
    const raf = requestAnimationFrame(() => {
      const lenis = lenisRef.current;
      if (lenis) lenis.scrollTo(0, { immediate: true, force: true });
      else window.scrollTo(0, 0);
      ScrollTrigger.refresh();
    });
    return () => cancelAnimationFrame(raf);
  }, [pathname]);

  return null;
}
