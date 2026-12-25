import { createFileRoute } from "@tanstack/react-router";
import { PageShell } from "@/components/page-shell";
import { useApi } from "@/hooks/use-api";
import { SideScrollIndicator } from "@/components/ui/side-scroll-indicator";
import { motion, useScroll, useTransform } from "framer-motion";
import { useRef } from "react";
import { Magnetic } from "@/components/ui/magnetic";
import { Briefcase, GraduationCap, Github, Linkedin } from "lucide-react";

export const Route = createFileRoute("/about")({
  head: () => ({
    meta: [
      { title: "About - Zeyad Mohammed" },
      { name: "description", content: "Background, values, and product-focused full-stack work." },
    ],
  }),
  component: About,
});

interface Profile {
  name: string;
  title: string;
  bio: string;
  pitch: string;
  location: string;
  availability: string;
}

function About() {
  const education = useApi<any[]>("/api/education");

  const experiences = [
    { id: "1", position: "Software Architect", company: "Freelance / Self-Employed", startDate: "2024", endDate: "", description: "Architecting full-stack solutions with React, .NET, and PostgreSQL. Delivering premium digital experiences from concept to deployment." },
    { id: "2", position: "Full Stack Developer", company: "Digital Agency Work", startDate: "2022", endDate: "2024", description: "Built and maintained production-grade web applications. Designed APIs, integrated third-party services, and optimized frontend performance." },
    { id: "3", position: "Frontend Developer", company: "Tech Startup", startDate: "2020", endDate: "2022", description: "Developed interactive UI components with React and TypeScript. Collaborated on design systems and improved accessibility across the platform." },
  ];

  const containerRef = useRef(null);
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start start", "end end"]
  });

  const imgY = useTransform(scrollYProgress, [0, 1], [0, 150]);
  const textY = useTransform(scrollYProgress, [0, 1], [0, -100]);

  return (
    <PageShell>
      <SideScrollIndicator />
      <div ref={containerRef} className="overflow-hidden pb-24 pt-32 sm:pb-32 sm:pt-40 lg:pt-56">
        <section className="responsive-shell">
          {/* INTRO */}
          <div className="mb-24 grid items-start gap-12 sm:mb-40 lg:grid-cols-[1.2fr_0.8fr] lg:gap-20">
            <motion.div
              style={{ y: textY }}
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8 }}
            >
              <span className="text-[10px] font-bold uppercase tracking-[0.4em] text-primary mb-8 block">The Biography</span>
              <h1 className="font-display text-7xl md:text-9xl leading-[0.85] tracking-tight mb-16">
                Engineer of <br /> <span className="text-muted-foreground/30 italic">Digital</span> Experiences.
              </h1>
              
              <div className="space-y-8 text-2xl md:text-3xl text-muted-foreground font-medium leading-[1.4] max-w-3xl">
                <p>
                  I'm Zeyad Mohammed, a Software Architect based in Cairo, Egypt. My work is defined by the intersection of <span className="text-foreground">technical rigor</span> and <span className="text-foreground">visual excellence</span>.
                </p>
                <p>
                  With over 4 years of experience building scalable systems, I specialize in architecting complex frontend applications and resilient backend ecosystems that prioritize user experience and performance.
                </p>
              </div>
            </motion.div>

            <div className="relative aspect-[4/5] rounded-[3rem] overflow-hidden bg-muted shadow-2xl shadow-black/10 group/image">
              <div className="absolute -inset-2 rounded-[4rem] bg-gradient-to-br from-primary/20 via-transparent to-primary/10 opacity-0 group-hover/image:opacity-100 transition-opacity duration-700 blur-xl pointer-events-none" />
              <motion.img 
                style={{ y: imgY, scale: 1.1 }}
                src="/about.png" 
                alt="Zeyad Mohammed"
                className="w-full h-full object-cover grayscale group-hover/image:grayscale-0 transition-all duration-1000 scale-105 group-hover/image:scale-110"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-background/60 via-background/10 to-transparent pointer-events-none" />
              <div className="absolute inset-0 ring-1 ring-inset ring-white/10 rounded-[3rem] pointer-events-none" />
              <div className="absolute bottom-0 left-0 right-0 p-8 bg-gradient-to-t from-background/80 to-transparent opacity-0 group-hover/image:opacity-100 transition-opacity duration-500 pointer-events-none">
                <div className="flex items-center gap-3">
                  <div className="h-2 w-2 rounded-full bg-primary animate-pulse" />
                  <span className="text-[10px] font-bold uppercase tracking-[0.3em] text-white">Zeyad Mohammed — Cairo, EG</span>
                </div>
              </div>
            </div>
          </div>

          <div className="grid gap-24 lg:grid-cols-2">
            {/* EXPERIENCE */}
            <div className="space-y-16">
              <div className="flex items-center justify-between border-b border-border pb-8">
                <h2 className="font-display text-4xl uppercase tracking-tight">Experience</h2>
                <Briefcase className="h-5 w-5 text-muted-foreground" />
              </div>
              
              <div className="space-y-12">
                {experiences.map((exp, i) => (
                  <motion.div 
                    key={exp.id}
                    initial={{ opacity: 0, x: -20 }}
                    whileInView={{ opacity: 1, x: 0 }}
                    viewport={{ once: true }}
                    transition={{ delay: i * 0.1 }}
                    className="group"
                  >
                    <div className="flex justify-between items-start mb-4">
                      <div>
                        <h3 className="text-2xl font-display uppercase tracking-tight group-hover:text-primary transition-colors">{exp.position}</h3>
                        <p className="text-muted-foreground font-medium">{exp.company}</p>
                      </div>
                      <span className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground pt-2">
                        {exp.startDate} — {exp.endDate || "Present"}
                      </span>
                    </div>
                    <p className="text-muted-foreground leading-relaxed font-medium">
                      {exp.description}
                    </p>
                  </motion.div>
                ))}
              </div>
            </div>

            {/* EDUCATION & PHILOSOPHY */}
            <div className="space-y-24">
              <div className="space-y-16">
                <div className="flex items-center justify-between border-b border-border pb-8">
                  <h2 className="font-display text-4xl uppercase tracking-tight">Education</h2>
                  <GraduationCap className="h-5 w-5 text-muted-foreground" />
                </div>
                
                <div className="space-y-12">
                  {(education.data || []).map((edu: any, i) => (
                    <motion.div 
                      key={edu.id}
                      initial={{ opacity: 0, x: 20 }}
                      whileInView={{ opacity: 1, x: 0 }}
                      viewport={{ once: true }}
                      transition={{ delay: i * 0.1 }}
                    >
                      <div className="flex justify-between items-start mb-4">
                        <div>
                          <h3 className="text-2xl font-display uppercase tracking-tight">{edu.degree}</h3>
                          <p className="text-muted-foreground font-medium">{edu.school}</p>
                        </div>
                        <span className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground pt-2">{edu.year}</span>
                      </div>
                    </motion.div>
                  ))}
                </div>
              </div>

              <div className="space-y-8 p-12 rounded-[3rem] bg-card border border-border">
                <h3 className="text-[10px] font-bold uppercase tracking-[0.4em] text-primary">Philosophy</h3>
                <p className="text-xl font-display leading-relaxed italic">
                  "Architecture is not just about structure, it's about the emotional resonance of the digital environment."
                </p>
                <div className="pt-8 flex gap-4">
                  <Magnetic strength={0.3}>
                    <a href="https://github.com/zeyadmohammeds" target="_blank" rel="noreferrer" className="h-12 w-12 rounded-full border border-border flex items-center justify-center hover:bg-foreground hover:text-background transition-all">
                      <Github className="h-5 w-5" />
                    </a>
                  </Magnetic>
                  <Magnetic strength={0.3}>
                    <a href="https://linkedin.com/in/zeyadmohammeds" target="_blank" rel="noreferrer" className="h-12 w-12 rounded-full border border-border flex items-center justify-center hover:bg-foreground hover:text-background transition-all">
                      <Linkedin className="h-5 w-5" />
                    </a>
                  </Magnetic>
                </div>
              </div>
            </div>
          </div>
        </section>
      </div>
    </PageShell>
  );
}
