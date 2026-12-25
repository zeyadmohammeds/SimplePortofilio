import { createFileRoute, useNavigate, useSearch, Link } from "@tanstack/react-router";
import { useApp } from "@/lib/mode-context";
import { useEffect, useState, type FormEvent, type KeyboardEvent } from "react";
import { motion, AnimatePresence, useAnimationControls } from "framer-motion";
import {
  Lock,
  ArrowRight,
  Shield,
  User,
  ArrowLeft,
  Eye,
  EyeOff,
  Loader2,
  Check,
  TriangleAlert,
  Bot,
  FolderKanban,
  Award,
} from "lucide-react";
import { fetchJson } from "@/lib/api-client";
import { toast } from "sonner";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/admin/login")({
  component: AdminLogin,
});

function useClock() {
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const id = window.setInterval(() => setNow(new Date()), 1000);
    return () => window.clearInterval(id);
  }, []);
  return now.toLocaleTimeString([], {
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  });
}

function useApiOnline() {
  const [online, setOnline] = useState<boolean | null>(null);
  useEffect(() => {
    const base = (import.meta.env.VITE_API_BASE_URL as string | undefined) ?? "";
    let cancelled = false;
    const check = async () => {
      try {
        const res = await fetch(`${base}/api/v1/projects`);
        if (!cancelled) setOnline(res.ok);
      } catch {
        if (!cancelled) setOnline(false);
      }
    };
    check();
    const id = window.setInterval(check, 30000);
    return () => {
      cancelled = true;
      window.clearInterval(id);
    };
  }, []);
  return online;
}

function AdminLogin() {
  const { setToken } = useApp();
  const navigate = useNavigate();
  const search = useSearch({ strict: false }) as { redirect?: string };
  const shake = useAnimationControls();
  const clock = useClock();
  const apiOnline = useApiOnline();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [remember, setRemember] = useState(true);
  const [capsOn, setCapsOn] = useState(false);
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [attempts, setAttempts] = useState(0);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (loading || success) return;
    setLoading(true);
    setError(null);

    try {
      const res = await fetchJson<any>("POST", "/api/auth/login", { email, password });
      const token = res?.data?.accessToken ?? res?.token;
      if (!token) throw new Error("Authentication failed: no token returned.");

      setToken(token, remember);
      setSuccess(true);
      toast.success("Identity verified. Access granted.");
      window.setTimeout(() => {
        navigate({ to: (search?.redirect as "/" ) ?? "/admin", search: {} as any });
      }, 650);
    } catch (err: any) {
      setAttempts((a) => a + 1);
      setError(err?.message || "Invalid credentials. Access denied.");
      toast.error("Access denied");
      shake.start({ x: [0, -12, 12, -8, 8, -4, 0], transition: { duration: 0.45 } });
      setLoading(false);
    }
  }

  function onPasswordKey(e: KeyboardEvent<HTMLInputElement>) {
    setCapsOn(e.getModifierState?.("CapsLock") ?? false);
  }

  const busy = loading || success;

  return (
    <div className="relative min-h-svh overflow-hidden bg-background text-foreground selection:bg-primary/20">
      <div className="grid min-h-svh lg:grid-cols-[1.05fr_1fr]">
        {/* ---------- Brand panel (desktop) ---------- */}
        <aside className="relative hidden flex-col justify-between overflow-hidden bg-foreground p-12 text-background lg:flex xl:p-16">
          <div
            aria-hidden
            className="pointer-events-none absolute inset-0 opacity-60"
            style={{
              backgroundImage:
                "radial-gradient(circle, rgba(255,255,255,0.14) 1px, transparent 1px)",
              backgroundSize: "26px 26px",
            }}
          />
          <div aria-hidden className="pointer-events-none absolute -right-40 -top-40 h-[520px] w-[520px] rounded-full bg-primary/25 blur-[140px]" />

          <div className="relative z-10">
            <div className="flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-primary font-display text-lg text-primary-foreground shadow-xl shadow-primary/30">
                ZM
              </div>
              <div>
                <p className="font-display text-xl leading-none italic">ZeyadOS</p>
                <p className="mt-1 text-[9px] font-bold uppercase tracking-[0.3em] text-background/50">
                  Admin Console
                </p>
              </div>
            </div>
          </div>

          <div className="relative z-10 max-w-xl">
            <motion.h1
              initial={{ opacity: 0, y: 32 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 1, ease: [0.16, 1, 0.3, 1] }}
              className="font-display text-7xl leading-[0.85] tracking-tight xl:text-8xl"
            >
              Terminal
              <br />
              <span className="italic text-primary">Access.</span>
            </motion.h1>
            <motion.p
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.15, duration: 1, ease: [0.16, 1, 0.3, 1] }}
              className="mt-8 max-w-md text-lg font-medium leading-relaxed text-background/60"
            >
              Projects, certifications, education, and messages — every module of
              this portfolio in one secure console, now with live analytics and
              an MCP bridge for AI assistants.
            </motion.p>

            <motion.ul
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3, duration: 1, ease: [0.16, 1, 0.3, 1] }}
              className="mt-12 space-y-4 text-sm font-semibold"
            >
              <li className="flex items-center gap-3 text-background/80">
                <FolderKanban className="h-4 w-4 text-primary" /> Full CRUD across every registry
              </li>
              <li className="flex items-center gap-3 text-background/80">
                <Award className="h-4 w-4 text-primary" /> Verified certification tracking
              </li>
              <li className="flex items-center gap-3 text-background/80">
                <Bot className="h-4 w-4 text-primary" /> MCP server — 15 tools for ChatGPT &amp; clients
              </li>
            </motion.ul>
          </div>

          <div className="relative z-10 flex flex-wrap items-center gap-x-8 gap-y-3 font-mono text-[10px] font-bold uppercase tracking-[0.25em] text-background/40">
            <span className="flex items-center gap-2">
              <span
                className={cn(
                  "h-2 w-2 rounded-full",
                  apiOnline === null ? "animate-pulse bg-amber-400" : apiOnline ? "bg-green-400" : "bg-red-400",
                )}
              />
              API {apiOnline === null ? "Checking" : apiOnline ? "Online" : "Offline"}
            </span>
            <span>JWT · Bearer</span>
            <span>{clock}</span>
          </div>
        </aside>

        {/* ---------- Form panel ---------- */}
        <main className="relative flex items-center justify-center px-5 py-10 sm:px-10">
          <div
            aria-hidden
            className="pointer-events-none absolute -right-32 -top-32 h-[420px] w-[420px] rounded-full bg-primary/10 blur-[120px] lg:hidden"
          />

          <motion.div animate={shake} className="relative w-full max-w-md">
            <motion.div
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
            >
              <Link
                to="/"
                className="press mb-10 inline-flex min-h-11 touch-manipulation items-center gap-2 text-[10px] font-bold uppercase tracking-widest text-muted-foreground transition-colors hover:text-primary"
              >
                <ArrowLeft className="h-4 w-4" />
                Back to public site
              </Link>

              <div className="mb-8 flex items-center gap-4 lg:hidden">
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-primary font-display text-lg text-primary-foreground shadow-lg shadow-primary/25">
                  ZM
                </div>
                <div>
                  <p className="font-display text-xl italic leading-none">ZeyadOS</p>
                  <p className="mt-1 flex items-center gap-2 font-mono text-[10px] font-bold uppercase tracking-widest text-muted-foreground">
                    <span
                      className={cn(
                        "h-1.5 w-1.5 rounded-full",
                        apiOnline === null ? "animate-pulse bg-amber-500" : apiOnline ? "bg-green-500" : "bg-destructive",
                      )}
                    />
                    API {apiOnline === null ? "checking" : apiOnline ? "online" : "offline"} · {clock}
                  </p>
                </div>
              </div>

              <div className="hidden h-16 w-16 items-center justify-center rounded-3xl border border-primary/25 bg-primary/10 text-primary shadow-lg shadow-primary/5 lg:flex">
                <Shield className="h-8 w-8" />
              </div>

              <h1 className="mt-6 font-display text-5xl tracking-tight sm:text-6xl">
                Welcome <span className="italic text-muted-foreground/30">back.</span>
              </h1>
              <p className="mt-4 text-base font-medium text-muted-foreground">
                Identify yourself to enter the console. Sessions are JWT-secured
                and rate-limited.
              </p>

              <form onSubmit={handleSubmit} className="mt-10 space-y-5" noValidate={false}>
                <AnimatePresence>
                  {error && (
                    <motion.div
                      role="alert"
                      initial={{ opacity: 0, y: -8, height: 0 }}
                      animate={{ opacity: 1, y: 0, height: "auto" }}
                      exit={{ opacity: 0, y: -8, height: 0 }}
                      className="overflow-hidden rounded-2xl border border-destructive/25 bg-destructive/5 px-5 py-4"
                    >
                      <p className="text-sm font-bold text-destructive">{error}</p>
                      {attempts >= 2 && (
                        <p className="mt-1 text-xs font-medium text-muted-foreground">
                          Attempt {attempts} — double-check your email and password.
                          Login is limited to 10 attempts per minute.
                        </p>
                      )}
                    </motion.div>
                  )}
                </AnimatePresence>

                <div className="space-y-2">
                  <label htmlFor="login-email" className="ml-1 text-[10px] font-bold uppercase tracking-[0.25em] text-muted-foreground">
                    Email
                  </label>
                  <div className="group relative">
                    <User className="pointer-events-none absolute left-5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground/50 transition-colors group-focus-within:text-primary" />
                    <input
                      id="login-email"
                      type="email"
                      autoComplete="email"
                      inputMode="email"
                      placeholder="admin@zeyad.me"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      required
                      disabled={busy}
                      className="min-h-13 w-full touch-manipulation rounded-2xl border border-border bg-muted/40 py-4 pl-12 pr-5 text-base font-medium outline-none transition-all placeholder:text-muted-foreground/40 focus:border-primary/40 focus:bg-muted/60 focus:ring-2 focus:ring-primary/20 disabled:opacity-60"
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <label htmlFor="login-password" className="ml-1 text-[10px] font-bold uppercase tracking-[0.25em] text-muted-foreground">
                    Password
                  </label>
                  <div className="group relative">
                    <Lock className="pointer-events-none absolute left-5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground/50 transition-colors group-focus-within:text-primary" />
                    <input
                      id="login-password"
                      type={showPassword ? "text" : "password"}
                      autoComplete="current-password"
                      placeholder="••••••••••"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      onKeyDown={onPasswordKey}
                      onKeyUp={onPasswordKey}
                      required
                      disabled={busy}
                      className="min-h-13 w-full touch-manipulation rounded-2xl border border-border bg-muted/40 py-4 pl-12 pr-14 text-base font-medium outline-none transition-all placeholder:text-muted-foreground/40 focus:border-primary/40 focus:bg-muted/60 focus:ring-2 focus:ring-primary/20 disabled:opacity-60"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((v) => !v)}
                      aria-label={showPassword ? "Hide password" : "Show password"}
                      aria-pressed={showPassword}
                      className="press absolute right-2 top-1/2 flex h-11 w-11 -translate-y-1/2 touch-manipulation items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
                    >
                      {showPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                    </button>
                  </div>
                  <AnimatePresence>
                    {capsOn && (
                      <motion.p
                        initial={{ opacity: 0, y: -4 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0 }}
                        className="flex items-center gap-2 pl-1 text-xs font-bold text-amber-600 dark:text-amber-400"
                      >
                        <TriangleAlert className="h-3.5 w-3.5" /> Caps Lock is on
                      </motion.p>
                    )}
                  </AnimatePresence>
                </div>

                <label className="flex min-h-11 cursor-pointer touch-manipulation items-center gap-3 pl-1">
                  <input
                    type="checkbox"
                    checked={remember}
                    onChange={(e) => setRemember(e.target.checked)}
                    className="h-5 w-5 rounded-md border-border accent-[#FF4D00]"
                  />
                  <span className="text-sm font-medium text-muted-foreground">
                    Remember this device
                    <span className="text-muted-foreground/60"> — keep me signed in after closing the tab</span>
                  </span>
                </label>

                <button
                  type="submit"
                  disabled={busy}
                  className={cn(
                    "press relative flex min-h-14 w-full touch-manipulation items-center justify-center gap-3 overflow-hidden rounded-2xl text-[12px] font-bold uppercase tracking-[0.25em] shadow-xl transition-colors disabled:opacity-70",
                    success
                      ? "bg-green-600 text-white shadow-green-600/25"
                      : "bg-foreground text-background shadow-black/15 hover:bg-primary hover:text-primary-foreground",
                  )}
                >
                  {success ? (
                    <>
                      <Check className="h-5 w-5" /> Access granted
                    </>
                  ) : loading ? (
                    <>
                      <Loader2 className="h-5 w-5 animate-spin" /> Verifying identity…
                    </>
                  ) : (
                    <>
                      Enter console <ArrowRight className="h-4 w-4" />
                    </>
                  )}
                </button>
              </form>

              <div className="mt-10 flex flex-wrap items-center gap-x-6 gap-y-2 font-mono text-[9px] font-bold uppercase tracking-[0.2em] text-muted-foreground/50">
                <span className="flex items-center gap-2">
                  <span className="h-1 w-1 rounded-full bg-primary" /> Encrypted session
                </span>
                <span className="flex items-center gap-2">
                  <span className="h-1 w-1 rounded-full bg-primary" /> ZeyadOS Console
                </span>
                <span className="flex items-center gap-2">
                  <span
                    className={cn(
                      "h-1.5 w-1.5 rounded-full lg:hidden",
                      apiOnline === null ? "animate-pulse bg-amber-500" : apiOnline ? "bg-green-500" : "bg-destructive",
                    )}
                  />
                  <span className="lg:hidden">
                    API {apiOnline === null ? "checking" : apiOnline ? "online" : "offline"}
                  </span>
                </span>
              </div>
            </motion.div>
          </motion.div>
        </main>
      </div>
    </div>
  );
}
