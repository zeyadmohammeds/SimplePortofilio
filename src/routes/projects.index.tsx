import { createFileRoute, Link } from "@tanstack/react-router";
import { SideScrollIndicator } from "@/components/ui/side-scroll-indicator";
import { useApi } from "@/hooks/use-api";
import { motion, AnimatePresence } from "framer-motion";
import { useMemo, useState, useEffect } from "react";
import {
  AppWindow,
  ArrowUpRight,
  ArrowRight,
  ChevronRight,
  Database,
  ExternalLink,
  Github,
  Globe,
  Layers3,
  LayoutGrid,
  Smartphone,
  X,
  Filter,
  Mail,
  MapPin,
} from "lucide-react";

export const Route = createFileRoute("/projects/")({
  head: () => ({
    meta: [
      { title: "Projects - Zeyad Mohammed" },
      {
        name: "description",
        content: "Selected projects across frontend, backend, and full-stack product work.",
      },
    ],
  }),
  component: Projects,
});

interface Project {
  id: string;
  name: string;
  tagline: string;
  description: string;
  type: string | number;
  stack: string[];
  metrics: Record<string, number>;
  year: number;
  repo: string;
  url?: string;
  image?: string;
  images?: string[];
}

const filters = [
  { id: "all", label: "All Works", icon: LayoutGrid },
  { id: "fullstack", label: "Fullstack", icon: Layers3 },
  { id: "frontend", label: "Frontend", icon: AppWindow },
  { id: "backend", label: "Backend", icon: Database },
  { id: "mobile", label: "Mobile", icon: Smartphone },
] as const;

function getTypeLabel(type: string | number) {
  if (typeof type === "number") {
    return ["frontend", "backend", "fullstack", "mobile"][type] ?? "fullstack";
  }
  return type?.toString().toLowerCase() || "fullstack";
}

function Projects() {
  const { data, loading } = useApi<Project[]>("/api/projects");
  const [filter, setFilter] = useState("all");
  const [selectedProject, setSelectedProject] = useState<Project | null>(null);
  const [isMobilePreviewOpen, setIsMobilePreviewOpen] = useState<Project | null>(null);

  const filtered = useMemo(() => {
    if (!data) return [];
    if (filter === "all") return data;
    return data.filter((project) => getTypeLabel(project.type) === filter);
  }, [data, filter]);

  const mouseX = useMemo(() => 0, []);
  const mouseY = useMemo(() => 0, []);

  return (
    <>
      <SideScrollIndicator />
      <div className="pb-24 sm:pb-32 pt-28 sm:pt-40 lg:pt-56">
        {/* HEADER SECTION */}
        <section className="responsive-shell mb-32">
          <div className="max-w-4xl">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="text-[10px] font-bold uppercase tracking-[0.4em] text-primary mb-8"
            >
              Selected Archives
            </motion.div>

            <motion.h1
              className="font-display text-6xl sm:text-7xl md:text-9xl tracking-tight leading-[0.85] text-foreground mb-10 sm:mb-12 overflow-hidden"
            >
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
                Full
              </motion.span>
              <span className="inline-block w-4 md:w-8" />
              <motion.span
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.8, duration: 1.5 }}
                className="text-muted-foreground/30 italic"
              >
                Spectrum.
              </motion.span>
            </motion.h1>

            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.4 }}
              className="-mx-1 flex items-center gap-2 overflow-x-auto px-1 pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
            >
              {filters.map((item) => {
                const active = filter === item.id;
                return (
                  <button
                    key={item.id}
                    onClick={() => setFilter(item.id)}
                    aria-pressed={active}
                    className={`press flex min-h-11 shrink-0 touch-manipulation items-center rounded-full px-6 py-2.5 text-[11px] font-bold uppercase tracking-widest transition-colors ${active
                      ? "bg-foreground text-background shadow-lg"
                      : "text-muted-foreground hover:text-foreground hover:bg-muted"
                    }`}
                  >
                    {item.label}
                  </button>
                );
              })}
            </motion.div>
          </div>
        </section>

        {/* PROJECTS LIST */}
        <section className="responsive-shell">
          <div className="flex flex-col">
            {loading &&
              Array.from({ length: 4 }).map((_, index) => (
                <div key={index} className="h-40 w-full mb-12 rounded-3xl bg-muted animate-pulse" />
              ))}

            <AnimatePresence mode="popLayout">
              {!loading &&
                filtered.map((project, index) => (
                  <ProjectCard
                    key={project.id}
                    project={project}
                    index={index}
                    isMobile={window.innerWidth < 768}
                    setSelectedProject={setSelectedProject}
                    setIsMobilePreviewOpen={setIsMobilePreviewOpen}
                  />
                ))}
            </AnimatePresence>
          </div>
        </section>

        {/* CTA SECTION */}
        <section className="responsive-shell pt-60">
          <div className="grid gap-16 lg:grid-cols-2 lg:gap-20 items-center">
            <div data-reveal="left">
              <h2 className="font-display text-6xl md:text-8xl leading-[0.85] tracking-tight mb-10">
                Interested in the <br /> <span className="text-primary italic">Architecture?</span>
              </h2>
              <p className="text-muted-foreground text-xl leading-relaxed max-w-md font-medium mb-12">
                I maintain a dedicated engineering lab where I showcase architectural diagrams, API benchmarks, and design system prototypes.
              </p>
              <Link to="/dev" className="h-16 inline-flex items-center px-10 rounded-full bg-foreground text-background font-medium hover:scale-105 transition-transform group">
                Engineering Lab
                <ArrowRight className="h-5 w-5 ml-3 group-hover:translate-x-1 transition-transform" />
              </Link>
            </div>

            <div data-reveal="right" className="relative aspect-square lg:aspect-[4/3] rounded-[2.5rem] sm:rounded-[4rem] bg-card overflow-hidden border border-border p-8 sm:p-12">
              <div className="absolute inset-0 bg-gradient-to-br from-primary/5 to-transparent" />
              <div className="relative z-10 h-full flex flex-col justify-between">
                <div className="flex justify-between items-start">
                  <div className="h-16 w-16 rounded-2xl bg-foreground text-background flex items-center justify-center">
                    <Database className="h-8 w-8" />
                  </div>
                  <div className="text-right">
                    <span className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">Version</span>
                    <div className="text-2xl font-display">v4.0.2</div>
                  </div>
                </div>

                <div className="space-y-4">
                  <div className="h-1 w-full bg-muted rounded-full overflow-hidden">
                    <motion.div
                      initial={{ width: 0 }}
                      whileInView={{ width: "85%" }}
                      transition={{ duration: 1.5, ease: "circOut" }}
                      className="h-full bg-primary"
                    />
                  </div>
                  <div className="flex justify-between text-[10px] font-bold uppercase tracking-widest text-muted-foreground">
                    <span>Performance</span>
                    <span>98%</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>
      </div>

      {/* Mobile Project Preview Modal */}
      {isMobilePreviewOpen && (
        <div className="fixed inset-0 z-[60] bg-background/95 backdrop-blur-xl flex items-center justify-center p-4 sm:p-8" onClick={() => setIsMobilePreviewOpen(null)}>
          <motion.div
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.9, opacity: 0 }}
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-lg max-h-[80vh] rounded-[3rem] bg-white shadow-2xl shadow-black/20 border border-border dark:bg-card overflow-hidden flex flex-col"
          >
            <div className="flex items-center justify-between p-6 border-b border-border/50">
              <button
                onClick={() => setIsMobilePreviewOpen(null)}
                className="flex h-12 w-12 items-center justify-center rounded-full border border-border bg-white text-foreground hover:bg-muted transition-all"
              >
                <X className="h-5 w-5" />
              </button>
              {selectedProject?.url && (
                <a
                  href={selectedProject.url.startsWith("http") ? selectedProject.url : `https://${selectedProject.url}`}
                  target="_blank"
                  rel="noreferrer"
                  className="flex h-12 w-12 items-center justify-center rounded-full border border-border bg-white text-foreground hover:bg-primary hover:text-white transition-all"
                >
                  <ExternalLink className="h-5 w-5" />
                </a>
              )}
            </div>

            <div className="flex-1 relative overflow-hidden">
              {selectedProject?.image && (
                <img
                  src={selectedProject.image}
                  alt={selectedProject.name}
                  className="w-full h-full object-cover"
                />
              )}
              <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
            </div>

            <div className="p-6">
              <div className="flex items-center gap-3 mb-4">
                <span className="text-[10px] font-bold font-mono text-muted-foreground uppercase tracking-widest">{selectedProject.year}</span>
                <div className="h-1 w-1 rounded-full bg-border" />
                <span className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground/60">{getTypeLabel(selectedProject.type)}</span>
              </div>
              <h2 className="font-display text-3xl sm:text-4xl uppercase tracking-tighter text-foreground leading-[0.8] mb-4">
                {selectedProject.name}
              </h2>
              <p className="text-lg text-muted-foreground font-medium leading-relaxed italic mb-6">
                {selectedProject.tagline}
              </p>

              <div className="flex flex-wrap gap-2 mb-6">
                {selectedProject.stack.slice(0, 6).map((s) => (
                  <span key={s} className="rounded-full border border-border bg-muted px-4 py-1.5 text-[10px] font-bold text-muted-foreground/70 uppercase tracking-widest">
                    {s}
                  </span>
                ))}
              </div>

              <div className="flex gap-3">
                {selectedProject.url && (
                  <a
                    href={selectedProject.url.startsWith("http") ? selectedProject.url : `https://${selectedProject.url}`}
                    target="_blank"
                    rel="noreferrer"
                    className="flex-1 h-14 inline-flex items-center justify-center gap-2 rounded-full bg-foreground text-background font-bold text-sm hover:scale-105 transition-transform"
                  >
                    Explore Platform
                    <ArrowUpRight className="h-4 w-4" />
                  </a>
                )}
                {selectedProject.repo && (
                  <a
                    href={`https://${selectedProject.repo}`}
                    target="_blank"
                    rel="noreferrer"
                    className="flex-1 h-14 inline-flex items-center justify-center gap-2 rounded-full border border-border font-bold text-sm hover:bg-foreground hover:text-background hover:border-foreground transition-all"
                  >
                    View Repository
                    <Github className="h-4 w-4" />
                  </a>
                )}
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </>
  );
}

function ProjectCard({
  project,
  index,
  isMobile,
  setSelectedProject,
  setIsMobilePreviewOpen,
}: {
  project: Project;
  index: number;
  isMobile: boolean;
  setSelectedProject: (p: Project | null) => void;
  setIsMobilePreviewOpen: (p: Project | null) => void;
}) {
  const [hovered, setHovered] = useState(false);
  const img = project.images?.[0] || project.image?.split("*")[0]?.trim();

  return (
    <motion.div
      key={project.id}
      layout
      initial={{ opacity: 0, y: 40 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.98 }}
      transition={{ duration: 0.6, delay: index * 0.05 }}
      className="group relative"
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      onClick={() => {
        if (isMobile) {
          setIsMobilePreviewOpen(project);
        } else {
          setSelectedProject(project);
        }
      }}
    >
      <Link to="/projects/$id" params={{ id: project.id }} className="block">
        <div className="flex flex-col md:flex-row md:items-center justify-between py-16 md:py-24 border-b border-border transition-colors hover:border-primary/40 cursor-pointer overflow-hidden">
          <div className="flex-1 space-y-6 relative z-10">
            <div className="flex items-center gap-6">
              <span className="text-[10px] font-bold font-mono text-muted-foreground uppercase tracking-widest">{project.year}</span>
              <div className="h-1 w-1 rounded-full bg-border" />
              <span className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground/60">{getTypeLabel(project.type)}</span>
            </div>
            <h2 className="font-display text-4xl sm:text-5xl md:text-9xl uppercase tracking-tighter transition-all group-hover:pl-6 group-hover:text-primary leading-[0.8]">
              {project.name}
            </h2>
          </div>

          <div className="mt-8 md:mt-0 md:w-1/3 relative z-10">
            <p className="text-xl text-muted-foreground font-medium max-w-sm leading-relaxed italic">
              {project.tagline}
            </p>
          </div>

          {!isMobile && (
            <div className="flex md:hidden items-center gap-2 mt-4 text-[10px] font-bold uppercase tracking-widest text-muted-foreground/50">
              <ChevronRight className="h-3 w-3" />
              Tap to view
            </div>
          )}

          {/* Desktop: Absolute positioned image preview within card (not fixed) */}
          {!isMobile && img && (
            <motion.div
              className="absolute right-0 top-0 h-full w-[35%] lg:w-[40%] overflow-hidden rounded-none bg-muted"
              style={{
                opacity: hovered ? 1 : 0,
                scale: hovered ? 1 : 0.9,
              }}
              transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
            >
              <img
                src={img}
                alt=""
                className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
              />
            </motion.div>
          )}
          {!isMobile && !img && (
            <motion.div
              className="absolute right-0 top-0 h-full w-[35%] lg:w-[40%] overflow-hidden rounded-none bg-muted flex items-center justify-center"
              style={{
                opacity: hovered ? 1 : 0,
                scale: hovered ? 1 : 0.9,
              }}
              transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
            >
              <Layers3 className="h-12 w-12 text-muted-foreground/20" />
            </motion.div>
          )}

          <div className="hidden md:flex h-20 w-20 lg:h-24 lg:w-24 items-center justify-center rounded-full border border-border group-hover:bg-primary group-hover:border-primary group-hover:text-white transition-all shadow-xl shadow-transparent group-hover:shadow-primary/20 relative z-10">
            <ArrowUpRight className="h-8 w-8 lg:h-10 lg:w-10" />
          </div>
        </div>
      </Link>
    </motion.div>
  );
}

export default Projects;
