"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import type { DistributorContent, LegalDoc } from "@/lib/cms";

export default function AdminDashboard() {
  const router = useRouter();
  const [ready, setReady] = useState(false);
  const [tab, setTab] = useState<"legal" | "distributor">("legal");
  const [docs, setDocs] = useState<LegalDoc[]>([]);
  const [distributor, setDistributor] = useState<DistributorContent | null>(null);
  const [status, setStatus] = useState("");
  const [form, setForm] = useState({
    title: "",
    category: "Certification",
    description: "",
    year: new Date().getFullYear().toString(),
    reference: "",
    published: true,
  });

  const load = useCallback(async () => {
    const auth = await fetch("/api/admin/auth").then((r) => r.json());
    if (!auth.authenticated) {
      router.replace("/admin/login");
      return;
    }
    const [legal, dist] = await Promise.all([
      fetch("/api/admin/legal").then((r) => r.json()),
      fetch("/api/admin/distributor").then((r) => r.json()),
    ]);
    setDocs(legal.docs || []);
    setDistributor(dist.distributor);
    setReady(true);
  }, [router]);

  useEffect(() => {
    const id = window.requestAnimationFrame(() => {
      load();
    });
    return () => window.cancelAnimationFrame(id);
  }, [load]);

  async function logout() {
    await fetch("/api/admin/auth", { method: "DELETE" });
    router.replace("/admin/login");
  }

  async function uploadDoc(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    Object.entries(form).forEach(([k, v]) => fd.set(k, String(v)));
    const res = await fetch("/api/admin/legal", { method: "POST", body: fd });
    if (!res.ok) {
      setStatus("Upload failed.");
      return;
    }
    setStatus("Document added.");
    e.currentTarget.reset();
    setForm({ title: "", category: "Certification", description: "", year: new Date().getFullYear().toString(), reference: "", published: true });
    load();
  }

  async function togglePublish(doc: LegalDoc) {
    await fetch("/api/admin/legal", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id: doc.id, published: !doc.published }),
    });
    load();
  }

  async function removeDoc(id: string) {
    if (!confirm("Delete this document?")) return;
    await fetch(`/api/admin/legal?id=${id}`, { method: "DELETE" });
    load();
  }

  async function saveDistributor(e: React.FormEvent) {
    e.preventDefault();
    if (!distributor) return;
    const res = await fetch("/api/admin/distributor", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(distributor),
    });
    setStatus(res.ok ? "Distributor page saved." : "Save failed.");
  }

  if (!ready) {
    return (
      <div className="grid min-h-[100svh] place-items-center text-muted">
        Loading…
      </div>
    );
  }

  return (
    <div className="min-h-[100svh] bg-paper-2">
      <header className="border-b border-ink/8 bg-paper">
        <div className="container-page flex items-center justify-between py-5">
          <div>
            <p className="text-[0.68rem] tracking-[0.18em] uppercase text-muted">Bistar Admin</p>
            <h1 className="font-serif text-2xl">Content panel</h1>
          </div>
          <button type="button" onClick={logout} className="magnetic btn-light focus-ring !py-2.5 !px-4 text-[0.72rem]">
            Sign out
          </button>
        </div>
      </header>

      <div className="container-page py-8">
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => setTab("legal")}
            className={`rounded-full px-4 py-2 text-sm ${tab === "legal" ? "bg-ink text-paper" : "border border-ink/15"}`}
          >
            Legal documents
          </button>
          <button
            type="button"
            onClick={() => setTab("distributor")}
            className={`rounded-full px-4 py-2 text-sm ${tab === "distributor" ? "bg-ink text-paper" : "border border-ink/15"}`}
          >
            Distributor page
          </button>
        </div>
        {status ? <p className="mt-4 text-sm text-rewake">{status}</p> : null}

        {tab === "legal" ? (
          <div className="mt-8 grid gap-8 lg:grid-cols-[0.9fr_1.1fr]">
            <form onSubmit={uploadDoc} className="rounded-[1.4rem] border border-ink/8 bg-paper p-6 space-y-4">
              <h2 className="font-serif text-2xl">Add document</h2>
              <input
                placeholder="Title"
                value={form.title}
                onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))}
                required
              />
              <input
                placeholder="Category"
                value={form.category}
                onChange={(e) => setForm((f) => ({ ...f, category: e.target.value }))}
              />
              <input
                placeholder="Year"
                value={form.year}
                onChange={(e) => setForm((f) => ({ ...f, year: e.target.value }))}
              />
              <input
                placeholder="Reference number (optional)"
                value={form.reference}
                onChange={(e) => setForm((f) => ({ ...f, reference: e.target.value }))}
              />
              <textarea
                placeholder="Short description"
                value={form.description}
                onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
              />
              <label className="flex items-center gap-2 text-sm">
                <input
                  type="checkbox"
                  checked={form.published}
                  onChange={(e) => setForm((f) => ({ ...f, published: e.target.checked }))}
                />
                Published
              </label>
              <input name="file" type="file" accept=".pdf,.png,.jpg,.jpeg,.webp" required />
              <button type="submit" className="magnetic btn-pink focus-ring">
                Upload
              </button>
            </form>

            <div className="space-y-3">
              {docs.map((doc) => (
                <article key={doc.id} className="rounded-[1.2rem] border border-ink/8 bg-paper p-5">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <p className="text-xs uppercase tracking-[0.16em] text-muted">
                        {doc.category} · {doc.published ? "Published" : "Draft"}
                      </p>
                      <h3 className="mt-1 font-display text-lg">{doc.title}</h3>
                      <p className="mt-1 text-sm text-ink-soft">{doc.description}</p>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      <button type="button" className="text-sm underline" onClick={() => togglePublish(doc)}>
                        {doc.published ? "Unpublish" : "Publish"}
                      </button>
                      <button type="button" className="text-sm text-bistar underline" onClick={() => removeDoc(doc.id)}>
                        Delete
                      </button>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          </div>
        ) : distributor ? (
          <form onSubmit={saveDistributor} className="mt-8 max-w-xl space-y-4 rounded-[1.4rem] border border-ink/8 bg-paper p-6">
            <h2 className="font-serif text-2xl">Distributor QR page</h2>
            <p className="text-sm text-muted">
              Public URL (not in navigation): <code className="text-ink">/d</code>
            </p>
            {(
              [
                ["heading", "Heading"],
                ["copy", "Supporting text"],
                ["phone", "Phone display"],
                ["phoneHref", "Phone link (tel:+91…)"],
                ["email", "Email"],
                ["ctaLabel", "Enquiry CTA label"],
                ["note", "Footer note"],
              ] as const
            ).map(([key, label]) => (
              <label key={key} className="block">
                <span className="text-xs uppercase tracking-[0.14em] text-muted">{label}</span>
                {key === "copy" ? (
                  <textarea
                    className="mt-1"
                    value={distributor[key]}
                    onChange={(e) => setDistributor({ ...distributor, [key]: e.target.value })}
                  />
                ) : (
                  <input
                    className="mt-1"
                    value={distributor[key]}
                    onChange={(e) => setDistributor({ ...distributor, [key]: e.target.value })}
                  />
                )}
              </label>
            ))}
            <button type="submit" className="magnetic btn-pink focus-ring">
              Save distributor page
            </button>
          </form>
        ) : null}
      </div>
    </div>
  );
}
