import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion, useDragControls } from "framer-motion";
import {
  ArrowRight,
  ArrowUpRight,
  Award,
  BadgeCheck,
  CalendarDays,
  Check,
  Cloud,
  Code2,
  Copy,
  Database,
  ExternalLink,
  Search,
  SearchX,
  ShieldCheck,
  X,
} from "lucide-react";
import { PageShell } from "@/components/page-shell";
import { SideScrollIndicator } from "@/components/ui/side-scroll-indicator";
import { useApi } from "@/hooks/use-api";
import type { Certificate } from "@/lib/api-client";
import { gsap, getLenis, registerGsap } from "@/lib/motion/gsap";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/certificates")({
  head: () => ({
    meta: [
      { title: "Certifications - Zeyad Mohammed" },
      {
        name: "description",
        content:
          "Professional certifications and credentials in cloud, backend, and frontend technologies.",
      },
    ],
  }),
  component: CertificatesPage,
});

/* ---------------- helpers ---------------- */

function iconForSkill(skill?: string) {
  const s = (skill ?? "").toLowerCase();
  if (s.includes("cloud") || s.includes("azure") || s.includes("aws"))
    return Cloud;
  if (s.includes("data") || s.includes("sql")) return Database;
  if (s.includes("react") || s.includes("front") || s.includes("web"))
    return Code2;
  return Award;
}

function formatDate(value?: string) {
  if (!value) return "—";
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return value;
  return d.toLocaleDateString(undefined, {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

function yearOf(value?: string) {
  if (!value) return "—";
  const d = new Date(value);
  return Number.isNaN(d.getTime()) ? value.slice(0, 4) : String(d.getFullYear());
}

/** GSAPReact-pattern counter: animates whenever the target value changes. */
function Counter({ value, suffix = "" }: { value: number; suffix?: string }) {
  const ref = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    if (!ref.current || !Number.isFinite(value)) return;
    registerGsap();
    const el = ref.current;
    const obj = { v: 0 };
    const tween = gsap.to(obj, {
      v: value,
      duration: 1.4,
      ease: "power2.out",
      onUpdate: () => {
        el.textContent = `${Math.round(obj.v)}${suffix}`;
      },
    });
    return () => {
      tween.kill();
    };
  }, [value, suffix]);

  return (
    <span ref={ref} className="tabular-nums">
      0{suffix}
    </span>
  );
}

/* ---------------- page ---------------- */

function CertificatesPage() {
  const { data, loading } = useApi<Certificate[]>("/api/certificates");
  const [filter, setFilter] = useState<string>("all");
  const [search, setSearch] = useState("");
  const [selected, setSelected] = useState<Certificate | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const certs = useMemo(() => data ?? [], [data]);

  const skills = useMemo(
    () =>
      Array.from(
        new Set(certs.map((c) => c.skill?.trim()).filter(Boolean) as string[]),
      ),
    [certs],
  );

  const filters = useMemo(
    () => [
      { id: "all", label: "All Credentials", icon: Award },
      { id: "verified", label: "Verified", icon: BadgeCheck },
      ...skills
        .slice(0, 6)
        .map((s) => ({ id: `skill:${s}`, label: s, icon: iconForSkill(s) })),
    ],
    [skills],
  );

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return certs.filter((cert) => {
      if (filter === "verified" && !cert.isVerified) return false;
      if (filter.startsWith("skill:") && cert.skill !== filter.slice(6))
        return false;
      if (!q) return true;
      return [cert.name, cert.issuer, cert.skill, cert.description, cert.credentialId]
        .filter(Boolean)
        .some((v) => v!.toLowerCase().includes(q));
    });
  }, [certs, filter, search]);

  const verifiedCount = certs.filter((c) => c.isVerified).length;
  const issuerCount = new Set(certs.map((c) => c.issuer)).size;
  const latestYear = certs.length
    ? Math.max(...certs.map((c) => Number(yearOf(c.issueDate)) || 0))
    : 0;
  const verifiedRate = certs.length
    ? Math.round((verifiedCount / certs.length) * 100)
    : 0;

  // Lock scroll (native + Lenis) while the detail sheet is open; Esc closes.
  useEffect(() => {
    if (!selected) return;
    const lenis = getLenis();
    document.body.style.overflow = "hidden";
    lenis?.stop();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setSelected(null);
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = "";
      lenis?.start();
      window.removeEventListener("keydown", onKey);
      setCopiedId(null);
    };
  }, [selected]);

  async function copyCredentialId(cert: Certificate) {
    if (!cert.credentialId) return;
    try {
      await navigator.clipboard.writeText(cert.credentialId);
      setCopiedId(cert.id);
      window.setTimeout(() => setCopiedId(null), 2000);
    } catch {
      setCopiedId(null);
    }
  }

  return (
    <PageShell>
      <SideScrollIndicator />
      <div className="pb-24 pt-32 sm:pb-32 sm:pt-40 lg:pt-56">
        {/* HEADER — mirrors the Projects page hero */}
        <section className="responsive-shell mb-16 sm:mb-24">
          <div className="max-w-5xl">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="mb-8 text-[10px] font-bold uppercase tracking-[0.4em] text-primary"
            >
              Verified Archives
            </motion.div>

            <motion.h1 className="display-fluid mb-10 overflow-hidden font-display tracking-tight text-foreground sm:mb-12">
              {"The".split("").map((letter, i) => (
                <motion.span
                  key={i}
                  initial={{ y: "100%" }}
                  animate={{ y: 0 }}
                  transition={{ duration: 1, delay: i * 0.05, ease: [0.16, 1, 0.3, 1] }}
                  className="inline-block"
                >
                  {letter}
                </motion.span>
              ))}
              <br />
              <motion.span
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.6, duration: 1 }}
              >
                Credential
              </motion.span>
              <span className="inline-block w-4 md:w-8" />
              <motion.span
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.8, duration: 1.5 }}
                className="italic text-muted-foreground/30"
              >
                Spectrum.
              </motion.span>
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.5, duration: 0.9 }}
              className="mb-12 max-w-xl text-lg font-medium leading-relaxed text-muted-foreground sm:text-xl"
            >
              Every credential below is a checkpoint — verified proof of depth in
              cloud, backend, and frontend engineering, earned one hard problem
              at a time.
            </motion.p>

            {/* Filters + search */}
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.65, duration: 0.9 }}
              className="space-y-4"
            >
              <div className="-mx-1 flex gap-2 overflow-x-auto px-1 pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
                {filters.map((item) => {
                  const active = filter === item.id;
                  const Icon = item.icon;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setFilter(item.id)}
                      aria-pressed={active}
                      className={cn(
                        "press flex min-h-11 shrink-0 touch-manipulation items-center gap-2 rounded-full px-5 py-2.5 text-[11px] font-bold uppercase tracking-widest transition-colors",
                        active
                          ? "bg-foreground text-background shadow-lg"
                          : "text-muted-foreground hover:bg-muted hover:text-foreground",
                      )}
                    >
                      <Icon className="h-4 w-4" />
                      {item.label}
                    </button>
                  );
                })}
              </div>

              <label className="group relative block max-w-md">
                <span className="sr-only">Search certifications</span>
                <Search className="pointer-events-none absolute left-5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground/50 transition-colors group-focus-within:text-primary" />
                <input
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  type="search"
                  placeholder="Search name, issuer, skill…"
                  className="h-12 w-full rounded-full border border-border bg-card/60 pl-12 pr-12 text-sm font-medium text-foreground outline-none backdrop-blur transition-all placeholder:text-muted-foreground/50 focus:border-primary/50 focus:ring-2 focus:ring-primary/20"
                />
                {search && (
                  <button
                    type="button"
                    aria-label="Clear search"
                    onClick={() => setSearch("")}
                    className="absolute right-2 top-1/2 flex h-8 w-8 -translate-y-1/2 touch-manipulation items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
                  >
                    <X className="h-4 w-4" />
                  </button>
                )}
              </label>
            </motion.div>
          </div>

          {/* Stats strip */}
          {!loading && certs.length > 0 && (
            <motion.dl
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.8, duration: 0.9 }}
              className="mt-16 grid grid-cols-2 gap-px overflow-hidden rounded-[2rem] border border-border bg-border/60 sm:mt-20 lg:grid-cols-4"
            >
              {[
                { label: "Credentials", value: certs.length, suffix: "" },
                { label: "Verified", value: verifiedCount, suffix: "" },
                { label: "Issuers", value: issuerCount, suffix: "" },
                { label: "Latest Year", value: latestYear, suffix: "" },
              ].map((stat) => (
                <div key={stat.label} className="bg-background px-6 py-6 sm:px-8 sm:py-8">
                  <dd className="font-display text-4xl tracking-tight text-foreground sm:text-5xl">
                    <Counter value={stat.value} suffix={stat.suffix} />
                  </dd>
                  <dt className="mt-2 text-[10px] font-bold uppercase tracking-[0.3em] text-muted-foreground/60">
                    {stat.label}
                  </dt>
                </div>
              ))}
            </motion.dl>
          )}
        </section>

        {/* CERTIFICATES LIST — Projects-style rows */}
        <section className="responsive-shell">
          <div className="flex flex-col">
            {loading &&
              Array.from({ length: 4 }).map((_, i) => (
                <div
                  key={i}
                  className="mb-8 h-36 w-full animate-pulse rounded-[2rem] bg-muted sm:h-40"
                />
              ))}

            {!loading && filtered.length === 0 && (
              <div className="flex flex-col items-center justify-center rounded-[3rem] border border-dashed border-border bg-muted/30 px-6 py-24 text-center sm:py-32">
                <div className="mb-8 flex h-20 w-20 items-center justify-center rounded-full bg-muted/60">
                  {certs.length === 0 ? (
                    <Award className="h-9 w-9 text-muted-foreground/40" />
                  ) : (
                    <SearchX className="h-9 w-9 text-muted-foreground/40" />
                  )}
                </div>
                <h3 className="mb-4 font-display text-4xl text-foreground">
                  {certs.length === 0 ? "No credentials yet" : "Nothing matches"}
                </h3>
                <p className="mb-10 max-w-sm text-lg font-medium text-muted-foreground">
                  {certs.length === 0
                    ? "The certification registry is currently empty."
                    : "Try a different skill filter or clear your search."}
                </p>
                {certs.length > 0 && (
                  <button
                    type="button"
                    onClick={() => {
                      setFilter("all");
                      setSearch("");
                    }}
                    className="press flex min-h-12 touch-manipulation items-center rounded-full bg-foreground px-8 text-sm font-bold text-background"
                  >
                    Clear filters
                  </button>
                )}
              </div>
            )}

            <AnimatePresence mode="popLayout">
              {!loading &&
                filtered.map((cert, index) => (
                  <CertificateRow
                    key={cert.id}
                    cert={cert}
                    index={index}
                    onOpen={() => setSelected(cert)}
                  />
                ))}
            </AnimatePresence>
          </div>
        </section>

        {/* CTA — mirrors the Projects page closer */}
        <section className="responsive-shell pt-32 sm:pt-60">
          <div className="grid items-center gap-16 lg:grid-cols-2 lg:gap-20">
            <div data-reveal="left">
              <h2 className="mb-8 font-display text-5xl leading-[0.9] tracking-tight sm:mb-10 sm:text-6xl md:text-8xl">
                Interested in <br /> the <span className="italic text-primary">Proof?</span>
              </h2>
              <p className="mb-10 max-w-md text-lg font-medium leading-relaxed text-muted-foreground sm:mb-12 sm:text-xl">
                Credentials are only the receipt. The real record is the work —
                production systems, shipped interfaces, and the engineering lab
                behind them.
              </p>
              <Link
                to="/contact"
                className="press inline-flex min-h-14 touch-manipulation items-center rounded-full bg-foreground px-10 text-background shadow-xl shadow-black/10 group"
              >
                Start a conversation
                <ArrowRight className="ml-3 h-5 w-5 transition-transform group-hover:translate-x-1" />
              </Link>
            </div>

            <div
              data-reveal="right"
              className="relative aspect-[4/3] overflow-hidden rounded-[2.5rem] border border-border bg-card p-8 sm:rounded-[4rem] sm:p-12 lg:aspect-[4/3]"
            >
              <div className="absolute inset-0 bg-gradient-to-br from-primary/5 to-transparent" />
              <div className="relative z-10 flex h-full flex-col justify-between">
                <div className="flex items-start justify-between">
                  <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-foreground text-background sm:h-16 sm:w-16">
                    <ShieldCheck className="h-7 w-7 sm:h-8 sm:w-8" />
                  </div>
                  <div className="text-right">
                    <span className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">
                      Verified Rate
                    </span>
                    <div className="font-display text-2xl sm:text-3xl">
                      <Counter value={verifiedRate} suffix="%" />
                    </div>
                  </div>
                </div>

                <div className="space-y-4">
                  <div className="h-1.5 w-full overflow-hidden rounded-full bg-muted">
                    <div
                      data-progress
                      data-progress-value={String(verifiedRate / 100)}
                      className="h-full w-full origin-left bg-primary will-change-transform"
                    />
                  </div>
                  <div className="flex justify-between text-[10px] font-bold uppercase tracking-widest text-muted-foreground">
                    <span>{verifiedCount} verified</span>
                    <span>{certs.length} total credentials</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>
      </div>

      {/* DETAIL SHEET / MODAL */}
      <AnimatePresence>
        {selected && (
          <CertificateDetail
            cert={selected}
            copied={copiedId === selected.id}
            onCopy={() => copyCredentialId(selected)}
            onClose={() => setSelected(null)}
          />
        )}
      </AnimatePresence>
    </PageShell>
  );
}

/* ---------------- row (Projects-style) ---------------- */

function CertificateRow({
  cert,
  index,
  onOpen,
}: {
  cert: Certificate;
  index: number;
  onOpen: () => void;
}) {
  const [hovered, setHovered] = useState(false);
  const SkillIcon = iconForSkill(cert.skill);

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 40 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.98 }}
      transition={{ duration: 0.6, delay: index * 0.05, ease: [0.16, 1, 0.3, 1] }}
      className="group relative"
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      <button
        type="button"
        onClick={onOpen}
        aria-haspopup="dialog"
        aria-label={`${cert.name} — ${cert.issuer}`}
        className="block w-full cursor-pointer touch-manipulation overflow-hidden text-left outline-none focus-visible:ring-2 focus-visible:ring-primary"
      >
        <div className="relative flex flex-col justify-between overflow-hidden border-b border-border py-12 transition-colors hover:border-primary/40 sm:py-16 lg:flex-row lg:items-center lg:py-24">
          <div className="relative z-10 flex-1 space-y-5 sm:space-y-6">
            <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
              <span className="font-mono text-[10px] font-bold uppercase tracking-widest text-muted-foreground">
                {yearOf(cert.issueDate)}
              </span>
              <div className="h-1 w-1 rounded-full bg-border" />
              <span className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground/60">
                {cert.issuer}
              </span>
              {cert.isVerified && (
                <span className="inline-flex items-center gap-1.5 rounded-full border border-green-600/25 bg-green-500/10 px-2.5 py-1 text-[9px] font-bold uppercase tracking-widest text-green-700 dark:text-green-400">
                  <BadgeCheck className="h-3 w-3" />
                  Verified
                </span>
              )}
              {cert.skill && (
                <span className="inline-flex items-center gap-1.5 rounded-full border border-border bg-muted/60 px-2.5 py-1 text-[9px] font-bold uppercase tracking-widest text-muted-foreground">
                  <SkillIcon className="h-3 w-3 text-primary" />
                  {cert.skill}
                </span>
              )}
            </div>

            <h2 className="font-display text-[clamp(1.9rem,6.5vw,5.5rem)] uppercase leading-[0.9] tracking-tight transition-all duration-500 group-hover:text-primary lg:group-hover:pl-6">
              {cert.name}
            </h2>

            {cert.description && (
              <p className="max-w-xl text-base font-medium italic leading-relaxed text-muted-foreground sm:text-lg lg:hidden">
                {cert.description}
              </p>
            )}
          </div>

          <div className="relative z-10 mt-6 lg:mt-0 lg:w-1/3">
            {cert.description ? (
              <p className="hidden max-w-sm text-xl font-medium italic leading-relaxed text-muted-foreground lg:block">
                {cert.description}
              </p>
            ) : (
              <p className="hidden font-mono text-sm text-muted-foreground lg:block">
                {cert.credentialId ?? ""}
              </p>
            )}
            <p className="mt-4 flex items-center gap-2 text-[10px] font-bold uppercase tracking-widest text-muted-foreground/50 lg:hidden">
              Tap to view credential
              <ArrowUpRight className="h-4 w-4 text-primary" />
            </p>
          </div>

          {/* Hover preview — desktop only, like Projects */}
          <motion.div
            aria-hidden
            className="pointer-events-none absolute right-0 top-0 hidden h-full w-[35%] overflow-hidden bg-muted lg:block lg:w-[38%]"
            initial={false}
            animate={{
              opacity: hovered ? 1 : 0,
              scale: hovered ? 1 : 0.92,
            }}
            transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
          >
            {cert.imageUrl ? (
              <img
                src={cert.imageUrl}
                alt=""
                className="h-full w-full object-cover"
              />
            ) : (
              <div className="flex h-full w-full flex-col items-center justify-center gap-4 bg-gradient-to-br from-primary/10 via-muted to-border/30 p-8">
                <Award className="h-16 w-16 text-primary/50" />
                <span className="text-center font-mono text-xs font-bold uppercase tracking-widest text-muted-foreground/70">
                  {cert.credentialId ?? cert.issuer}
                </span>
              </div>
            )}
          </motion.div>

          <div className="relative z-10 ml-6 hidden h-20 w-20 shrink-0 items-center justify-center rounded-full border border-border shadow-xl shadow-transparent transition-all group-hover:border-primary group-hover:bg-primary group-hover:text-white group-hover:shadow-primary/25 lg:flex lg:h-24 lg:w-24">
            <ArrowUpRight className="h-8 w-8 lg:h-10 lg:w-10" />
          </div>
        </div>
      </button>
    </motion.div>
  );
}

/* ---------------- detail sheet ---------------- */

function CertificateDetail({
  cert,
  copied,
  onCopy,
  onClose,
}: {
  cert: Certificate;
  copied: boolean;
  onCopy: () => void;
  onClose: () => void;
}) {
  const controls = useDragControls();
  const SkillIcon = iconForSkill(cert.skill);

  return (
    <div
      className="fixed inset-0 z-[120] flex items-end justify-center sm:items-center sm:p-6"
      role="presentation"
      onClick={onClose}
    >
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="absolute inset-0 bg-background/70 backdrop-blur-xl"
      />

      <motion.div
        role="dialog"
        aria-modal="true"
        aria-label={`${cert.name} details`}
        initial={{ y: 90, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        exit={{ y: 90, opacity: 0 }}
        transition={{ type: "spring", stiffness: 320, damping: 32 }}
        drag="y"
        dragListener={false}
        dragControls={controls}
        dragConstraints={{ top: 0, bottom: 0 }}
        dragElastic={{ top: 0, bottom: 0.5 }}
        onDragEnd={(_, info) => {
          if (info.offset.y > 110 || info.velocity.y > 500) onClose();
        }}
        onClick={(e) => e.stopPropagation()}
        className="relative flex max-h-[92svh] w-full max-w-2xl flex-col overflow-hidden rounded-t-[2.5rem] border border-border bg-background shadow-2xl shadow-black/25 sm:rounded-[2.5rem] dark:bg-[#111111]"
      >
        {/* Drag handle (mobile sheet affordance) */}
        <div
          className="flex cursor-grab touch-none justify-center pb-1 pt-3 active:cursor-grabbing sm:hidden"
          onPointerDown={(e) => controls.start(e)}
          aria-hidden
        >
          <div className="h-1.5 w-12 rounded-full bg-border" />
        </div>

        <div className="flex items-center justify-between px-6 pt-4 sm:px-8 sm:pt-6">
          <span className="text-[10px] font-bold uppercase tracking-[0.3em] text-primary">
            Credential Detail
          </span>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close details"
            className="press flex h-11 w-11 touch-manipulation items-center justify-center rounded-full border border-border bg-card text-foreground transition-colors hover:bg-muted"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="overflow-y-auto overscroll-contain px-6 pb-[max(1.75rem,env(safe-area-inset-bottom))] sm:px-8">
          {/* Visual */}
          <div className="relative mb-8 mt-5 h-44 overflow-hidden rounded-[2rem] bg-muted sm:h-56">
            {cert.imageUrl ? (
              <img
                src={cert.imageUrl}
                alt={`${cert.name} badge`}
                className="h-full w-full object-cover"
              />
            ) : (
              <div className="flex h-full w-full flex-col items-center justify-center gap-4 bg-gradient-to-br from-primary/15 via-muted to-border/40">
                <Award className="h-16 w-16 text-primary sm:h-20 sm:w-20" strokeWidth={1.4} />
                <span className="px-6 text-center font-mono text-[11px] font-bold uppercase tracking-widest text-muted-foreground">
                  {cert.issuer}
                </span>
              </div>
            )}
            {cert.isVerified && (
              <span className="absolute right-4 top-4 inline-flex items-center gap-1.5 rounded-full border border-green-600/25 bg-background/90 px-3 py-1.5 text-[9px] font-bold uppercase tracking-widest text-green-700 backdrop-blur dark:text-green-400">
                <BadgeCheck className="h-3.5 w-3.5" />
                Verified
              </span>
            )}
          </div>

          <h2 className="font-display text-4xl leading-[0.95] tracking-tight text-foreground sm:text-5xl">
            {cert.name}
          </h2>
          <p className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-2 text-base font-medium text-muted-foreground sm:text-lg">
            <span>{cert.issuer}</span>
            {cert.skill && (
              <span className="inline-flex items-center gap-1.5 rounded-full border border-border bg-muted/60 px-3 py-1 text-[10px] font-bold uppercase tracking-widest">
                <SkillIcon className="h-3.5 w-3.5 text-primary" />
                {cert.skill}
              </span>
            )}
          </p>

          {cert.description && (
            <p className="mt-6 text-base font-medium leading-relaxed text-muted-foreground sm:text-lg">
              {cert.description}
            </p>
          )}

          {/* Meta grid */}
          <dl className="mt-8 grid grid-cols-2 gap-px overflow-hidden rounded-[1.5rem] border border-border bg-border/60">
            <div className="bg-background px-5 py-4 dark:bg-[#111111]">
              <dt className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-[0.25em] text-muted-foreground/60">
                <CalendarDays className="h-3.5 w-3.5 text-primary" /> Issued
              </dt>
              <dd className="mt-2 text-sm font-bold text-foreground sm:text-base">
                {formatDate(cert.issueDate)}
              </dd>
            </div>
            <div className="bg-background px-5 py-4 dark:bg-[#111111]">
              <dt className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-[0.25em] text-muted-foreground/60">
                <CalendarDays className="h-3.5 w-3.5 text-primary" /> Expires
              </dt>
              <dd className="mt-2 text-sm font-bold text-foreground sm:text-base">
                {cert.expiryDate ? formatDate(cert.expiryDate) : "No expiry"}
              </dd>
            </div>
            <div className="col-span-2 bg-background px-5 py-4 dark:bg-[#111111]">
              <dt className="text-[10px] font-bold uppercase tracking-[0.25em] text-muted-foreground/60">
                Credential ID
              </dt>
              <dd className="mt-2 flex items-center justify-between gap-3">
                <span className="break-all font-mono text-sm font-bold text-foreground sm:text-base">
                  {cert.credentialId ?? "—"}
                </span>
                {cert.credentialId && (
                  <button
                    type="button"
                    onClick={onCopy}
                    aria-label={copied ? "Credential ID copied" : "Copy credential ID"}
                    className={cn(
                      "press flex h-10 shrink-0 touch-manipulation items-center gap-2 rounded-full border px-4 text-[11px] font-bold uppercase tracking-widest transition-colors",
                      copied
                        ? "border-green-600/30 bg-green-500/10 text-green-700 dark:text-green-400"
                        : "border-border text-muted-foreground hover:bg-muted hover:text-foreground",
                    )}
                  >
                    {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
                    {copied ? "Copied" : "Copy"}
                  </button>
                )}
              </dd>
            </div>
          </dl>

          {/* Actions */}
          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            {cert.credentialUrl && (
              <a
                href={cert.credentialUrl}
                target="_blank"
                rel="noreferrer"
                className="press flex min-h-13 flex-1 touch-manipulation items-center justify-center gap-2 rounded-full bg-foreground px-8 py-3.5 text-sm font-bold text-background"
              >
                Verify Credential
                <ExternalLink className="h-4 w-4" />
              </a>
            )}
            <button
              type="button"
              onClick={onClose}
              className="press flex min-h-13 flex-1 touch-manipulation items-center justify-center rounded-full border border-border px-8 py-3.5 text-sm font-bold text-foreground transition-colors hover:bg-muted sm:flex-none sm:px-10"
            >
              Close
            </button>
          </div>
        </div>
      </motion.div>
    </div>
  );
}

export default CertificatesPage;
