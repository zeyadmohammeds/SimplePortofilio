import { createFileRoute } from "@tanstack/react-router";
import { AdminShell } from "@/components/admin/admin-shell";
import { useApi } from "@/hooks/use-api";
import { useApp } from "@/lib/mode-context";
import { fetchJson, type Certificate } from "@/lib/api-client";
import { useEffect, useState, type FormEvent } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Plus,
  X,
  Trash2,
  Pencil,
  Loader2,
  AlertTriangle,
  Check,
  Award,
  Calendar,
  Eye,
  ExternalLink,
  Search,
} from "lucide-react";
import { toast } from "sonner";

export const Route = createFileRoute("/admin/certificates")({
  head: () => ({
    meta: [
      { title: "Certifications — Admin Console" },
      { name: "robots", content: "noindex, nofollow" },
    ],
  }),
  component: CertificatesAdmin,
});

interface DraftCert {
  id?: string;
  name: string;
  issuer: string;
  credentialId: string;
  issueDate: string;
  expiryDate: string;
  credentialUrl: string;
  imageUrl: string;
  description: string;
  skill: string;
  isVerified: boolean;
}

function emptyDraft(): DraftCert {
  return {
    id: undefined,
    name: "",
    issuer: "",
    credentialId: "",
    issueDate: "",
    expiryDate: "",
    credentialUrl: "",
    imageUrl: "",
    description: "",
    skill: "",
    isVerified: true,
  };
}

function certToDraft(e: Certificate): DraftCert {
  return {
    id: e.id,
    name: e.name,
    issuer: e.issuer,
    credentialId: e.credentialId ?? "",
    issueDate: e.issueDate,
    expiryDate: e.expiryDate ?? "",
    credentialUrl: e.credentialUrl ?? "",
    imageUrl: e.imageUrl ?? "",
    description: e.description ?? "",
    skill: e.skill ?? "",
    isVerified: e.isVerified,
  };
}

function CertificatesAdmin() {
  const { token } = useApp();
  const { data, loading, refetch } = useApi<Certificate[]>(
    "/api/certificates",
    [],
    token,
  );

  const [drawerOpen, setDrawerOpen] = useState(false);
  const [editing, setEditing] = useState<Certificate | null>(null);
  const [confirmDelete, setConfirmDelete] = useState<Certificate | null>(null);
  const [busy, setBusy] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  const [skillFilter, setSkillFilter] = useState<string>("all");

  const skills = Array.from(
    new Set((data ?? []).map((c) => c.skill?.trim()).filter(Boolean) as string[]),
  );
  const filtered = (data ?? []).filter((c) => {
    if (skillFilter === "verified" && !c.isVerified) return false;
    if (skillFilter.startsWith("skill:") && c.skill !== skillFilter.slice(6)) return false;
    const q = search.trim().toLowerCase();
    if (!q) return true;
    return [c.name, c.issuer, c.skill, c.credentialId]
      .filter(Boolean)
      .some((v) => v!.toLowerCase().includes(q));
  });

  function openNew() {
    setEditing(null);
    setDrawerOpen(true);
  }
  function openEdit(e: Certificate) {
    setEditing(e);
    setDrawerOpen(true);
  }

  async function handleDelete(e: Certificate) {
    if (!e.id) return;
    setBusy(e.id);
    try {
      await fetchJson(
        "DELETE",
        `/api/admin/certificates/${e.id}`,
        undefined,
        token ?? undefined,
      );
      toast.success("Credential removed from registry");
      refetch();
      setConfirmDelete(null);
    } catch {
      toast.error("Failed to decommission credential");
    } finally {
      setBusy(null);
    }
  }

  return (
    <AdminShell>
      <div className="mx-auto max-w-6xl px-6 py-12 lg:py-24">
        {/* Header Section */}
        <div className="mb-20 space-y-10">
          <div className="flex items-center gap-4 text-xs font-semibold uppercase tracking-[0.2em] text-primary">
            <span className="h-1.5 w-1.5 rounded-full bg-primary" />
            Credential Registry
          </div>

          <div className="flex flex-col gap-10 md:flex-row md:items-end md:justify-between">
            <div className="space-y-6">
              <h1 className="font-display text-6xl tracking-tight text-foreground md:text-8xl">
                Certifications <span className="italic">Registry.</span>
              </h1>
              <p className="max-w-md text-xl text-muted-foreground leading-relaxed">
                Documenting verified credentials, certifications, and professional
                mastery across the technology stack.
              </p>
            </div>

            <button
              onClick={openNew}
              className="pill-button h-16 px-10 gap-4 text-sm font-bold uppercase tracking-widest shadow-2xl shadow-primary/20"
            >
              <Plus className="h-6 w-6" />
              Register Credential
            </button>
          </div>
        </div>

        {/* Search & Filters */}
        <div className="mb-12 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="-mx-1 flex gap-2 overflow-x-auto px-1 pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
            {[{ id: "all", label: "All" }, { id: "verified", label: "Verified" }, ...skills.map((s) => ({ id: `skill:${s}`, label: s }))].map((f) => (
              <button
                key={f.id}
                type="button"
                onClick={() => setSkillFilter(f.id)}
                aria-pressed={skillFilter === f.id}
                className={`press flex min-h-11 shrink-0 touch-manipulation items-center rounded-full px-5 py-2 text-[11px] font-bold uppercase tracking-widest transition-colors ${
                  skillFilter === f.id
                    ? "bg-foreground text-background shadow-lg"
                    : "text-muted-foreground hover:bg-muted hover:text-foreground"
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>
          <label className="relative block w-full max-w-sm">
            <span className="sr-only">Search certifications</span>
            <Search className="pointer-events-none absolute left-5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground/50" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              type="search"
              placeholder="Search name, issuer, skill, ID…"
              className="min-h-12 w-full rounded-full border border-border bg-white/70 py-3 pl-12 pr-5 text-sm font-medium outline-none transition-all placeholder:text-muted-foreground/50 focus:border-primary/40 focus:ring-2 focus:ring-primary/20 dark:bg-white/5"
            />
          </label>
        </div>

        {/* List Section */}
        <div className="space-y-4">
          {loading ? (
            Array(3).fill(null).map((_, i) => (
              <div key={i} className="h-32 w-full animate-pulse rounded-[2.5rem] bg-muted/10 border border-border/5" />
            ))
          ) : filtered.length === 0 ? (
            <div className="flex flex-col items-center justify-center rounded-[3.5rem] border border-dashed border-border bg-muted/5 py-40 text-center">
              <div className="mb-8 flex h-24 w-24 items-center justify-center rounded-full bg-muted/10">
                <Award className="h-10 w-10 text-muted-foreground/30" />
              </div>
              <h3 className="font-display text-4xl mb-4 text-foreground">
                No credentials found
              </h3>
              <p className="text-xl text-muted-foreground">
                {(data ?? []).length === 0
                  ? "The certification registry is currently empty."
                  : "No credentials match this search or filter."}
              </p>
              {(data ?? []).length > 0 && (
                <button
                  type="button"
                  onClick={() => { setSearch(""); setSkillFilter("all"); }}
                  className="press mt-8 min-h-11 touch-manipulation rounded-full bg-foreground px-7 text-sm font-bold text-background"
                >
                  Clear search &amp; filters
                </button>
              )}
            </div>
          ) : (
            <div className="grid gap-6">
              {filtered.map((e) => (
                <motion.div
                  key={e.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="group relative overflow-hidden rounded-[3rem] border border-border bg-white p-10 transition-all duration-500 hover:border-primary/30 hover:shadow-2xl hover:shadow-black/5 dark:bg-black/20"
                >
                  {e.isVerified && (
                    <div className="absolute top-6 right-6 flex items-center gap-2 px-3 py-1.5 rounded-full bg-green-500/10 border border-green-500/20 text-green-500 text-xs font-bold uppercase tracking-widest">
                      <Check className="h-4 w-4" /> Verified
                    </div>
                  )}

                  <div className="flex flex-col gap-8 sm:flex-row sm:items-center sm:justify-between">
                    <div className="flex items-center gap-10">
                      <div className="flex h-24 w-24 items-center justify-center rounded-[2rem] bg-primary/5 text-primary shadow-inner group-hover:scale-105 transition-transform duration-500">
                        <Award className="h-10 w-10" />
                      </div>
                      <div className="space-y-3">
                        <h3 className="text-3xl font-bold tracking-tight text-foreground">
                          {e.name}
                        </h3>
                        <div className="flex flex-wrap items-center gap-6 text-base font-medium text-muted-foreground">
                          <span className="text-foreground/80">{e.issuer}</span>
                          <span className="h-1.5 w-1.5 rounded-full bg-border" />
                          <span className="flex items-center gap-2">
                            {e.skill && (
                              <>
                                <Calendar className="h-5 w-5 opacity-50 text-primary" />
                                {e.skill}
                              </>
                            )}
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-4 self-end sm:self-auto">
                      {e.credentialUrl && (
                        <a
                          href={e.credentialUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="rounded-full bg-muted/50 p-5 text-muted-foreground hover:bg-primary/10 hover:text-primary transition-all duration-300"
                        >
                          <ExternalLink className="h-7 w-7" />
                        </a>
                      )}
                      <button
                        onClick={() => openEdit(e)}
                        className="rounded-full bg-muted/50 p-5 text-muted-foreground hover:bg-primary/10 hover:text-primary transition-all duration-300"
                      >
                        <Pencil className="h-7 w-7" />
                      </button>
                      <button
                        onClick={() => setConfirmDelete(e)}
                        className="rounded-full bg-muted/50 p-5 text-muted-foreground hover:bg-destructive/10 hover:text-destructive transition-all duration-300"
                      >
                        <Trash2 className="h-7 w-7" />
                      </button>
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
          )}
        </div>

        {/* Side Panel Drawer */}
        <AnimatePresence>
          {drawerOpen && (
            <CertificateDrawer
              entry={editing}
              onClose={() => setDrawerOpen(false)}
              onSaved={() => {
                setDrawerOpen(false);
                refetch();
              }}
            />
          )}
        </AnimatePresence>

        {/* Delete Modal */}
        <AnimatePresence>
          {confirmDelete && (
            <div className="fixed inset-0 z-[100] grid place-items-center bg-background/60 p-6 backdrop-blur-xl" onClick={() => setConfirmDelete(null)}>
              <motion.div
                initial={{ scale: 0.9, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0.9, opacity: 0 }}
                onClick={(e) => e.stopPropagation()}
                className="w-full max-w-lg rounded-[3.5rem] border border-border bg-white p-16 shadow-2xl dark:bg-[#0F0F0F]"
              >
                <div className="mx-auto mb-10 flex h-28 w-28 items-center justify-center rounded-full bg-destructive/10 text-destructive">
                  <AlertTriangle className="h-14 w-14" />
                </div>
                <h3 className="text-center font-display text-5xl mb-6">
                  Decommission?
                </h3>
                <p className="text-center text-xl text-muted-foreground leading-relaxed">
                  Removing{" "}
                  <span className="text-foreground font-bold underline decoration-primary/30 underline-offset-8">
                    {confirmDelete.name}
                  </span>{" "}
                  will permanently purge this credential.
                </p>
                <div className="mt-16 grid grid-cols-2 gap-8">
                  <button
                    onClick={() => setConfirmDelete(null)}
                    className="rounded-full border border-border py-5 text-sm font-bold uppercase tracking-widest text-muted-foreground hover:bg-muted/50 transition-all"
                  >
                    Abort
                  </button>
                  <button
                    onClick={() => handleDelete(confirmDelete)}
                    className="rounded-full bg-destructive py-5 text-sm font-bold uppercase tracking-widest text-white shadow-xl shadow-destructive/20 hover:scale-105 active:scale-95 transition-all"
                  >
                    {busy === confirmDelete.id ? (
                      <Loader2 className="h-6 w-6 animate-spin mx-auto" />
                    ) : (
                      "Confirm Purge"
                    )}
                  </button>
                </div>
              </motion.div>
            </div>
          )}
        </AnimatePresence>
      </div>
    </AdminShell>
  );
}

function CertificateDrawer({
  entry,
  onClose,
  onSaved,
}: {
  entry: Certificate | null;
  onClose: () => void;
  onSaved: () => void;
}) {
  const { token } = useApp();
  const [draft, setDraft] = useState<DraftCert>(
    () => (entry ? certToDraft(entry) : emptyDraft()),
  );
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const h = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", h);
    return () => window.removeEventListener("keydown", h);
  }, [onClose]);

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = {
        id: entry?.id,
        name: draft.name,
        issuer: draft.issuer,
        credentialId: draft.credentialId || undefined,
        issueDate: draft.issueDate || new Date().toISOString().split("T")[0],
        expiryDate: draft.expiryDate || undefined,
        credentialUrl: draft.credentialUrl || undefined,
        imageUrl: draft.imageUrl || undefined,
        description: draft.description || undefined,
        skill: draft.skill || undefined,
        isVerified: draft.isVerified,
      };
      await fetchJson(
        "POST",
        "/api/admin/certificates",
        payload,
        token ?? undefined,
      );
      toast.success("Synchronized successfully");
      onSaved();
    } catch (err: any) {
      if (err.details) setErrors(err.details);
      toast.error(err.message || "Failed to update registry");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-background/60 backdrop-blur-xl" onClick={onClose}>
      <motion.aside
        initial={{ x: "100%" }}
        animate={{ x: 0 }}
        exit={{ x: "100%" }}
        transition={{ type: "spring", damping: 30, stiffness: 200 }}
        onClick={(e) => e.stopPropagation()}
        className="flex h-full w-full max-w-4xl flex-col border-l border-border bg-white shadow-pop dark:bg-[#0A0A0A]"
      >
        <div className="flex items-center justify-between border-b border-border p-12">
          <div className="space-y-2">
            <span className="text-[10px] font-bold uppercase tracking-[0.4em] text-primary">
              {entry ? "// Registry Update" : "// Initialize Node"}
            </span>
            <h2 className="font-display text-5xl tracking-tight text-foreground">
              {entry ? "Edit Credential" : "Register Credential"}
            </h2>
          </div>
          <button
            onClick={onClose}
            className="flex h-16 w-16 items-center justify-center rounded-full border border-border bg-background hover:bg-muted/50 transition-all duration-300"
          >
            <X className="h-8 w-8" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-16 space-y-16 no-scrollbar">
          <Field label="Credential Name" error={errors.name}>
            <input
              value={draft.name}
              onChange={(e) => setDraft((d) => ({ ...d, name: e.target.value }))}
              className="premium-input"
              placeholder="Certification name..."
            />
          </Field>

          <Field label="Issuing Organization" error={errors.issuer}>
            <input
              value={draft.issuer}
              onChange={(e) => setDraft((d) => ({ ...d, issuer: e.target.value }))}
              className="premium-input"
              placeholder="e.g. Amazon Web Services, Microsoft..."
            />
          </Field>

          <div className="grid grid-cols-2 gap-12">
            <Field label="Credential ID (optional)">
              <input
                value={draft.credentialId}
                onChange={(e) => setDraft((d) => ({ ...d, credentialId: e.target.value }))}
                className="premium-input"
                placeholder="Cert-12345..."
              />
            </Field>
            <Field label="Skill / Technology" error={errors.skill}>
              <input
                value={draft.skill}
                onChange={(e) => setDraft((d) => ({ ...d, skill: e.target.value }))}
                className="premium-input"
                placeholder="e.g. React, Azure, AWS..."
              />
            </Field>
          </div>

          <div className="grid grid-cols-2 gap-12">
            <Field label="Issue Date (YYYY-MM-DD)">
              <input
                type="date"
                value={draft.issueDate}
                onChange={(e) => setDraft((d) => ({ ...d, issueDate: e.target.value }))}
                className="premium-input"
              />
            </Field>
            <Field label="Expiry Date (optional)">
              <input
                type="date"
                value={draft.expiryDate}
                onChange={(e) => setDraft((d) => ({ ...d, expiryDate: e.target.value }))}
                className="premium-input"
              />
            </Field>
          </div>

          <Field label="Verify URL (optional)">
            <input
              value={draft.credentialUrl}
              onChange={(e) => setDraft((d) => ({ ...d, credentialUrl: e.target.value }))}
              className="premium-input"
              placeholder="https://credly.com/..."
            />
          </Field>

          <Field label="Badge Image URL (optional)">
            <input
              value={draft.imageUrl}
              onChange={(e) => setDraft((d) => ({ ...d, imageUrl: e.target.value }))}
              className="premium-input"
              placeholder="/images/certificates/...png"
            />
          </Field>

          <Field label="Description">
            <textarea
              value={draft.description}
              onChange={(e) => setDraft((d) => ({ ...d, description: e.target.value }))}
              rows={4}
              className="premium-input py-6 resize-none leading-relaxed"
              placeholder="What does this certification validate..."
            />
          </Field>

          <Field label="Verified Credential">
            <label className="flex items-center gap-4 cursor-pointer">
              <input
                type="checkbox"
                checked={draft.isVerified}
                onChange={(e) => setDraft((d) => ({ ...d, isVerified: e.target.checked }))}
                className="rounded border-border text-primary bg-background focus:ring-0"
              />
              <span className="text-base font-medium text-foreground">
                Mark as verified credential
              </span>
            </label>
          </Field>

          {/* Live Preview Card */}
          <div className="pt-12">
            <div className="rounded-[3.5rem] border border-border bg-muted/5 p-12 space-y-10 relative overflow-hidden group">
              <div className="absolute top-0 right-0 p-8 opacity-10 group-hover:opacity-20 transition-opacity">
                <Award className="h-32 w-32" />
              </div>
              <span className="text-[10px] font-bold uppercase tracking-[0.4em] text-muted-foreground/40 flex items-center gap-3">
                <Eye className="h-5 w-5" /> Live Registry Preview
              </span>
              <div className="space-y-6 relative z-10">
                <h3 className="font-display text-4xl text-foreground leading-tight">
                  {draft.name || "Credential Name"}
                </h3>
                <p className="text-2xl text-muted-foreground/80">{draft.issuer || "Issuing Organization"}</p>
                {draft.skill && (
                  <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-primary/40">
                    <div className="h-1 w-4 bg-primary rounded-full" />
                    <span>{draft.skill}</span>
                  </div>
                )}
                <div className="flex items-center gap-4 text-base font-bold text-primary/60">
                  <Calendar className="h-5 w-5" />
                  {draft.issueDate || "Issue Date"}
                </div>
                {draft.isVerified && (
                  <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-green-500/10 border border-green-500/20 text-green-500 text-xs font-bold uppercase tracking-widest">
                    <Check className="h-4 w-4" /> Verified
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>

        <div className="border-t border-border p-12 flex items-center justify-between bg-muted/5">
          <button
            onClick={onClose}
            className="text-xs font-bold uppercase tracking-[0.3em] text-muted-foreground hover:text-foreground transition-colors"
          >
            Discard Draft
          </button>
          <button
            onClick={onSubmit}
            disabled={saving}
            className="pill-button h-20 px-16 gap-6 text-sm font-bold uppercase tracking-widest shadow-2xl shadow-primary/20 hover:scale-105"
          >
            {saving ? (
              <Loader2 className="h-7 w-7 animate-spin" />
            ) : (
              <>
                <Check className="h-7 w-7" /> Commit to Registry
              </>
            )}
          </button>
        </div>

        <style>{`
          .premium-input {
            width: 100%;
            border-bottom: 2px solid var(--border);
            background: transparent;
            padding: 1.5rem 0;
            font-size: 1.25rem;
            font-weight: 500;
            outline: none;
            transition: all 400ms cubic-bezier(0.16, 1, 0.3, 1);
          }
          .premium-input:focus {
            border-bottom-color: var(--primary);
            padding-left: 0.5rem;
          }
          .no-scrollbar::-webkit-scrollbar {
            display: none;
          }
          .no-scrollbar {
            -ms-overflow-style: none;
            scrollbar-width: none;
          }
        `}</style>
      </motion.aside>
    </div>
  );
}

function Field({
  label,
  error,
  children,
}: {
  label: string;
  error?: string;
  children: React.ReactNode;
}) {
  return (
    <div className="space-y-4">
      <label className="text-[10px] font-bold uppercase tracking-[0.3em] text-muted-foreground/50">
        {label}
      </label>
      {children}
      {error && (
        <p className="text-sm font-bold text-destructive animate-pulse">{error}</p>
      )}
    </div>
  );
}

export default CertificatesAdmin;
