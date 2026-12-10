
"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

export default function AdminLoginPage() {
  const router = useRouter();

  const [username, setUsername] = useState("admin");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    let active = true;

    fetch("/api/admin/auth", { cache: "no-store" })
      .then((response) => response.json())
      .then((data) => {
        if (active && data.authenticated) {
          router.replace("/admin");
        }
      })
      .catch(() => undefined);

    return () => {
      active = false;
    };
  }, [router]);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();

    setLoading(true);
    setError("");

    try {
      const response = await fetch("/api/admin/auth", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          username,
          password,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        setError(data.error || "Invalid username or password.");
        return;
      }

      router.replace("/admin");
      router.refresh();
    } catch {
      setError("Unable to connect. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="flex min-h-[100svh] items-center justify-center bg-paper-2 px-6">
      <form
        onSubmit={onSubmit}
        className="w-full max-w-sm rounded-[1.4rem] border border-ink/8 bg-paper p-8"
      >
        <p className="eyebrow">Bistar Admin</p>

        <h1 className="mt-3 font-serif text-3xl">
          Sign in
        </h1>

        <p className="mt-3 text-sm text-ink-soft">
          Sign in with your authorized username and password.
        </p>

        <label className="mt-8 block">
          <span className="mb-2 block text-sm">
            Username
          </span>

          <input
            type="text"
            name="username"
            autoComplete="username"
            placeholder="Enter username"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            required
          />
        </label>

        <label className="mt-5 block">
          <span className="mb-2 block text-sm">
            Password
          </span>

          <input
            type="password"
            name="password"
            autoComplete="current-password"
            placeholder="Enter password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />
        </label>

        {error ? (
          <p className="mt-4 text-sm text-bistar" role="alert">
            {error}
          </p>
        ) : null}

        <button
          type="submit"
          className="magnetic btn-pink mt-8 w-full focus-ring disabled:opacity-50"
          disabled={loading}
        >
          {loading ? "Signing in…" : "Sign in"}
        </button>
      </form>
    </div>
  );
}
