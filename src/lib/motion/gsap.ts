import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import type Lenis from "lenis";

let registered = false;

/** Register GSAP plugins once (client-only). Safe to call anywhere. */
export function registerGsap() {
  if (registered || typeof window === "undefined") return;
  gsap.registerPlugin(ScrollTrigger);
  gsap.defaults({ ease: "power3.out", duration: 0.9 });
  // Mobile URL-bar resizes shouldn't thrash trigger positions.
  ScrollTrigger.config({ ignoreMobileResize: true });
  registered = true;
}

export function prefersReducedMotion(): boolean {
  return (
    typeof window !== "undefined" &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches
  );
}

export function isMobileViewport(): boolean {
  return typeof window !== "undefined" && window.innerWidth < 768;
}

type LenisWindow = Window & { __lenis?: Lenis | null };

/** The single Lenis instance created by <ScrollEngine/>, if any. */
export function getLenis(): Lenis | null {
  if (typeof window === "undefined") return null;
  return (window as LenisWindow).__lenis ?? null;
}

export function setLenis(lenis: Lenis | null) {
  if (typeof window === "undefined") return;
  (window as LenisWindow).__lenis = lenis;
}

/** Ask the scroll engine to (re)attach reveals to newly mounted nodes. */
export function refreshScrollReveals() {
  if (typeof window === "undefined") return;
  window.dispatchEvent(new CustomEvent("app:reveal-refresh"));
}

export { gsap, ScrollTrigger };
