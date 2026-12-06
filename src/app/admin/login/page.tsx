"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

export default function AdminLoginPage() {
  const router = useRouter();
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetch("/api/admin/auth")
      .then((r) => r.json())
      .then((d) => {
        if (d.authenticated) router.replace("/admin");
      })
      .catch(() => undefined);
  }, [router]);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError("");
    const res = await fetch("/api/admin/auth", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ password }),
    });
    setLoading(false);
    if (!res.ok) {
      setError("Invalid password.");
      return;
    }
    router.replace("/admin");
  }

  return (
    <div className="flex min-h-[100svh] items-center justify-center bg-paper-2 px-6">
      <form onSubmit={onSubmit} className="w-full max-w-sm rounded-[1.4rem] border border-ink/8 bg-paper p-8">
        <p className="eyebrow">Admin</p>
        <h1 className="mt-3 font-serif text-3xl">Sign in</h1>
        <p className="mt-3 text-sm text-ink-soft">Authorized access for legal documents and distributor content.</p>
        <label className="mt-8 block">
          <span className="sr-only">Password</span>
          <input
            type="password"
            name="password"
            autoComplete="current-password"
            placeholder="Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />
        </label>
        {error ? <p className="mt-3 text-sm text-bistar">{error}</p> : null}
        <button type="submit" className="magnetic btn-pink mt-8 w-full focus-ring" disabled={loading}>
          {loading ? "Signing in…" : "Sign in"}
        </button>
      </form>
    </div>
  );
}
