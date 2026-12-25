import { createFileRoute } from "@tanstack/react-router";
import { AdminShell } from "@/components/admin/admin-shell";
import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import {
  Bot,
  Check,
  Copy,
  ExternalLink,
  Loader2,
  PlugZap,
  RefreshCw,
  ShieldCheck,
  Terminal,
} from "lucide-react";
import { toast } from "sonner";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/admin/mcp")({
  head: () => ({
    meta: [
      { title: "MCP Connect — Admin Console" },
      { name: "robots", content: "noindex, nofollow" },
    ],
  }),
  component: McpConnectAdmin,
});

type EnvKey = "local" | "prod";

const BASES: Record<EnvKey, string> = {
  local: "http://localhost:5098",
  prod: "https://zeyadportfolio.runasp.net",
};

const TOOL_GROUPS: {
  title: string;
  tools: { name: string; desc: string; admin?: boolean }[];
}[] = [
  {
    title: "Profile & Skills",
    tools: [
      { name: "getProfile", desc: "Name, title, bio, skills, availability" },
      { name: "listSkills", desc: "Skills grouped by backend / frontend / devops" },
    ],
  },
  {
    title: "Projects",
    tools: [
      { name: "listProjects", desc: "List with type & search filters" },
      { name: "getProject", desc: "Single project by ID" },
      { name: "createProject", desc: "Create a project entry", admin: true },
      { name: "updateProject", desc: "Update a project entry", admin: true },
      { name: "deleteProject", desc: "Soft-delete a project", admin: true },
    ],
  },
  {
    title: "Certifications",
    tools: [
      { name: "listCertificates", desc: "List with skill / verified filters" },
      { name: "getCertificate", desc: "Single certificate by ID" },
      { name: "createCertificate", desc: "Register a credential", admin: true },
      { name: "updateCertificate", desc: "Update a credential", admin: true },
      { name: "deleteCertificate", desc: "Soft-delete a credential", admin: true },
    ],
  },
  {
    title: "Education & Contact",
    tools: [
      { name: "listEducation", desc: "All education entries" },
      { name: "submitContact", desc: "Submit a contact message" },
    ],
  },
  {
    title: "Admin",
    tools: [{ name: "getStats", desc: "Dashboard counts across registries", admin: true }],
  },
];

const SAMPLE_PROMPTS = [
  "What skills does Zeyad work with?",
  "List his certifications and issuers",
  "Show verified certificates only",
  "Get details on the Azure Developer credential",
  "How many projects are in the portfolio?",
];

function CopyButton({ text, label, copied, onCopy }: { text: string; label: string; copied: boolean; onCopy: (t: string) => void }) {
  return (
    <button
      type="button"
      onClick={() => onCopy(text)}
      aria-label={label}
      className={cn(
        "press flex h-10 shrink-0 touch-manipulation items-center gap-2 rounded-full border px-4 text-[10px] font-bold uppercase tracking-widest transition-colors",
        copied
          ? "border-green-600/30 bg-green-500/10 text-green-700 dark:text-green-400"
          : "border-border text-muted-foreground hover:bg-muted hover:text-foreground",
      )}
    >
      {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
      {copied ? "Copied" : "Copy"}
    </button>
  );
}

function McpConnectAdmin() {
  const [env, setEnv] = useState<EnvKey>("local");
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [checking, setChecking] = useState(false);
  const [status, setStatus] = useState<{ online: boolean; ms: number | null; at: string | null }>({
    online: false,
    ms: null,
    at: null,
  });

  const base = BASES[env];

  const configJson = JSON.stringify(
    {
      mcpServers: {
        "zeyad-portfolio": {
          url: `${base}/mcp`,
        },
      },
    },
    null,
    2,
  );

  async function copy(text: string, key: string) {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedKey(key);
      toast.success("Copied to clipboard");
      window.setTimeout(() => setCopiedKey((k) => (k === key ? null : k)), 2000);
    } catch {
      toast.error("Copy failed — select and copy manually");
    }
  }

  async function checkStatus(targetBase = base) {
    setChecking(true);
    const started = performance.now();
    try {
      const res = await fetch(`${targetBase}/api/v1/certificates`);
      const ms = Math.round(performance.now() - started);
      setStatus({ online: res.ok, ms, at: new Date().toLocaleTimeString() });
    } catch {
      setStatus({ online: false, ms: Math.round(performance.now() - started), at: new Date().toLocaleTimeString() });
    } finally {
      setChecking(false);
    }
  }

  useEffect(() => {
    checkStatus("http://localhost:5098");
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const endpoints = [
    {
      key: "streamable",
      badge: "Recommended",
      title: "Streamable HTTP",
      method: "POST",
      url: `${base}/mcp`,
      desc: "The standard MCP transport. Works with ChatGPT connectors, Claude, Cursor, and other modern MCP clients.",
    },
    {
      key: "sse",
      badge: "Real-time",
      title: "Server-Sent Events",
      method: "GET",
      url: `${base}/sse`,
      desc: "Persistent event stream variant for clients that prefer SSE. Same tools, long-lived connection.",
    },
    {
      key: "legacy",
      badge: "Fallback",
      title: "Legacy JSON-RPC",
      method: "POST",
      url: `${base}/mcp/legacy`,
      desc: "Simple JSON-RPC 2.0 bridge for basic HTTP clients. POST a { method, params } body; GET returns capabilities.",
    },
  ];

  return (
    <AdminShell>
      <div className="mx-auto max-w-6xl px-5 py-12 sm:px-6 lg:py-24">
        {/* Header */}
        <div className="mb-16 space-y-10 sm:mb-20">
          <div className="flex items-center gap-4 text-xs font-semibold uppercase tracking-[0.2em] text-primary">
            <span className="h-1.5 w-1.5 rounded-full bg-primary" />
            Model Context Protocol
          </div>
          <div className="max-w-3xl space-y-6">
            <h1 className="font-display text-6xl tracking-tight text-foreground sm:text-7xl lg:text-8xl">
              Connect <span className="italic">MCP.</span>
            </h1>
            <p className="max-w-xl text-lg font-medium leading-relaxed text-muted-foreground sm:text-xl">
              This backend is a live MCP server. Point ChatGPT — or any MCP client —
              at it and the assistant can read your profile, projects, certifications,
              and education, and (with an admin token) manage them.
            </p>
          </div>

          {/* Status + env toggle */}
          <div className="flex flex-wrap items-center gap-3">
            <div className="flex items-center gap-3 rounded-full border border-border bg-white/70 px-5 py-3 dark:bg-white/5">
              <span
                className={cn(
                  "h-2.5 w-2.5 rounded-full",
                  checking || status.at === null ? "animate-pulse bg-amber-500" : status.online ? "bg-green-500" : "bg-destructive",
                )}
              />
              <span className="text-[11px] font-bold uppercase tracking-widest text-muted-foreground">
                {checking || status.at === null
                  ? "Checking backend…"
                  : status.online
                    ? `Backend online · ${status.ms}ms`
                    : "Backend unreachable"}
              </span>
              {status.at && !checking && (
                <span className="font-mono text-[10px] text-muted-foreground/60">{status.at}</span>
              )}
              <button
                type="button"
                onClick={() => checkStatus()}
                disabled={checking}
                aria-label="Re-check backend status"
                className="press flex h-9 w-9 touch-manipulation items-center justify-center rounded-full border border-border text-muted-foreground transition-colors hover:bg-muted hover:text-foreground disabled:opacity-50"
              >
                {checking ? <Loader2 className="h-4 w-4 animate-spin" /> : <RefreshCw className="h-4 w-4" />}
              </button>
            </div>

            <div className="flex rounded-full border border-border bg-white/70 p-1 dark:bg-white/5" role="tablist" aria-label="Environment">
              {(Object.keys(BASES) as EnvKey[]).map((key) => (
                <button
                  key={key}
                  type="button"
                  role="tab"
                  aria-selected={env === key}
                  onClick={() => setEnv(key)}
                  className={cn(
                    "press min-h-10 touch-manipulation rounded-full px-5 text-[11px] font-bold uppercase tracking-widest transition-colors",
                    env === key ? "bg-foreground text-background shadow-lg" : "text-muted-foreground hover:text-foreground",
                  )}
                >
                  {key === "local" ? "Localhost" : "Production"}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Endpoints */}
        <section aria-label="MCP endpoints" className="space-y-6">
          <h2 className="flex items-center gap-3 font-display text-4xl tracking-tight text-foreground">
            <PlugZap className="h-7 w-7 text-primary" /> Endpoints
          </h2>
          <div className="grid gap-6 lg:grid-cols-3">
            {endpoints.map((ep, i) => (
              <motion.article
                key={ep.key}
                initial={{ opacity: 0, y: 24 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.08, duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
                className="card-lift flex flex-col rounded-[2rem] border border-border bg-white p-7 dark:bg-white/5"
              >
                <div className="mb-5 flex items-center justify-between gap-3">
                  <span className="rounded-full bg-primary/10 px-3 py-1 text-[9px] font-bold uppercase tracking-widest text-primary">
                    {ep.badge}
                  </span>
                  <span className="font-mono text-[10px] font-bold uppercase tracking-widest text-muted-foreground">
                    {ep.method}
                  </span>
                </div>
                <h3 className="font-display text-2xl tracking-tight text-foreground">{ep.title}</h3>
                <p className="mt-3 flex-1 text-sm font-medium leading-relaxed text-muted-foreground">{ep.desc}</p>
                <div className="mt-6 flex items-center gap-2">
                  <code className="min-w-0 flex-1 truncate rounded-xl border border-border bg-muted/50 px-4 py-3 font-mono text-xs font-bold text-foreground">
                    {ep.url}
                  </code>
                  <CopyButton text={ep.url} label={`Copy ${ep.title} URL`} copied={copiedKey === ep.key} onCopy={(t) => copy(t, ep.key)} />
                </div>
              </motion.article>
            ))}
          </div>
        </section>

        {/* Config + steps */}
        <section aria-label="Connection setup" className="mt-20 grid gap-8 lg:grid-cols-2">
          <div data-reveal="left" className="rounded-[2.5rem] border border-border bg-white p-7 dark:bg-white/5 sm:p-10">
            <h2 className="flex items-center gap-3 font-display text-4xl tracking-tight text-foreground">
              <Bot className="h-7 w-7 text-primary" /> Client Config
            </h2>
            <p className="mt-4 text-sm font-medium leading-relaxed text-muted-foreground">
              Paste this into your MCP client configuration (ChatGPT connector, Claude,
              Cursor, VS Code…). Switch the toggle above for the production host.
            </p>
            <div className="relative mt-6">
              <pre className="overflow-x-auto rounded-[1.5rem] bg-[#0A0A0A] p-6 font-mono text-xs leading-relaxed text-[#E5E5E5]">{configJson}</pre>
              <div className="absolute right-3 top-3 [&_button]:border-white/20 [&_button]:bg-white/10 [&_button]:text-white">
                <CopyButton text={configJson} label="Copy MCP configuration JSON" copied={copiedKey === "config"} onCopy={(t) => copy(t, "config")} />
              </div>
            </div>
            <p className="mt-5 flex items-start gap-2 text-xs font-medium leading-relaxed text-muted-foreground">
              <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
              Read tools are public. Write tools are marked Admin below — for clients that
              support custom headers, add <code className="font-mono font-bold text-foreground">Authorization: Bearer &lt;admin-token&gt;</code> using a token from this console's login.
            </p>
          </div>

          <div data-reveal="right" className="rounded-[2.5rem] border border-border bg-white p-7 dark:bg-white/5 sm:p-10">
            <h2 className="flex items-center gap-3 font-display text-4xl tracking-tight text-foreground">
              <Terminal className="h-7 w-7 text-primary" /> Setup Steps
            </h2>
            <ol className="mt-8 space-y-7">
              {[
                {
                  title: "Start the backend",
                  body: "The MCP server lives inside the API on port 5098 (in-memory dev database).",
                  code: "dotnet run --project src/API --launch-profile http",
                },
                {
                  title: "Add the server in your MCP client",
                  body: "In ChatGPT: Settings → Connectors → Add MCP server, then paste the Streamable HTTP URL above.",
                },
                {
                  title: "Ask something",
                  body: "The assistant discovers all tools automatically. Try one of these prompts:",
                },
              ].map((step, i) => (
                <li key={step.title} className="flex gap-4">
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-primary/10 font-display text-base italic text-primary">
                    {i + 1}
                  </span>
                  <div className="min-w-0">
                    <h3 className="text-base font-bold text-foreground">{step.title}</h3>
                    <p className="mt-1 text-sm font-medium leading-relaxed text-muted-foreground">{step.body}</p>
                    {step.code && (
                      <code className="mt-3 block overflow-x-auto rounded-xl bg-[#0A0A0A] px-4 py-3 font-mono text-xs font-bold text-[#E5E5E5]">
                        {step.code}
                      </code>
                    )}
                  </div>
                </li>
              ))}
            </ol>
            <ul className="mt-6 flex flex-wrap gap-2 pl-13">
              {SAMPLE_PROMPTS.map((p) => (
                <li key={p}>
                  <button
                    type="button"
                    onClick={() => copy(p, `prompt:${p}`)}
                    className="press min-h-10 touch-manipulation rounded-full border border-border px-4 text-xs font-semibold text-muted-foreground transition-colors hover:border-primary/40 hover:text-primary"
                    aria-label={`Copy prompt: ${p}`}
                  >
                    {copiedKey === `prompt:${p}` ? "Copied ✓" : `“${p}”`}
                  </button>
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* Tools directory */}
        <section aria-label="MCP tools" className="mt-20">
          <div className="mb-8 flex flex-wrap items-end justify-between gap-4" data-reveal="up">
            <h2 className="font-display text-4xl tracking-tight text-foreground sm:text-5xl">
              Tool <span className="italic text-muted-foreground/40">Directory</span>
            </h2>
            <span className="font-mono text-[11px] font-bold uppercase tracking-widest text-muted-foreground">
              {TOOL_GROUPS.reduce((n, g) => n + g.tools.length, 0)} tools · standard MCP discovery
            </span>
          </div>
          <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
            {TOOL_GROUPS.map((group, gi) => (
              <motion.article
                key={group.title}
                initial={{ opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-60px" }}
                transition={{ delay: gi * 0.06, duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
                className="rounded-[2rem] border border-border bg-white p-7 dark:bg-white/5"
              >
                <h3 className="mb-5 text-[10px] font-bold uppercase tracking-[0.3em] text-primary">{group.title}</h3>
                <ul className="space-y-4">
                  {group.tools.map((tool) => (
                    <li key={tool.name} className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <code className="font-mono text-sm font-bold text-foreground">{tool.name}</code>
                        <p className="mt-0.5 text-xs font-medium text-muted-foreground">{tool.desc}</p>
                      </div>
                      {tool.admin ? (
                        <span className="shrink-0 rounded-full bg-amber-500/10 px-2.5 py-1 text-[9px] font-bold uppercase tracking-widest text-amber-600 dark:text-amber-400">
                          Admin
                        </span>
                      ) : (
                        <span className="shrink-0 rounded-full bg-green-500/10 px-2.5 py-1 text-[9px] font-bold uppercase tracking-widest text-green-700 dark:text-green-400">
                          Public
                        </span>
                      )}
                    </li>
                  ))}
                </ul>
              </motion.article>
            ))}
          </div>

          <p className="mt-10 flex items-center gap-2 text-sm font-medium text-muted-foreground">
            <ExternalLink className="h-4 w-4 text-primary" />
            Full API contracts for every tool are mirrored in Swagger at{" "}
            <code className="font-mono font-bold text-foreground">{base}/swagger</code> (Development).
          </p>
        </section>
      </div>
    </AdminShell>
  );
}

export default McpConnectAdmin;
