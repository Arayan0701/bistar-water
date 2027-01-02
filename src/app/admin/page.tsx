
"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import type { DistributorContent, LegalDoc } from "@/lib/cms";
import ProductsPanel from "./production/products-panel";
import DailyClosingPanel from "./production/daily-closing-panel";
import MediaPanel from "./media-panel";

type ProductionUser = {
  id: string;
  name: string;
  username: string;
  role:
  | "ADMIN"
  | "CHIBHDA_STAFF"
  | "RAJKOT_STAFF"
  | "PRODUCTION_VIEWER";
  isActive: boolean;
  createdAt: string;
};

type AdminTab =
  | "legal"
  | "distributor"
  | "media"
  | "users"
  | "products"
  | "closing"
  | "employees";

type ApiResponse = {
  [key: string]: any;
};

// Safely read JSON responses and identify HTML/404/500 responses.
async function readApiResponse(url: string): Promise<ApiResponse> {
  const response = await fetch(url, {
    cache: "no-store",
  });

  const text = await response.text();

  let data: ApiResponse;

  try {
    data = JSON.parse(text);
  } catch {
    console.error(
      `API returned non-JSON response: ${url}`,
      response.status,
      text.slice(0, 500)
    );

    throw new Error(
      `${url} returned an invalid response (${response.status}). Check the API route.`
    );
  }

  if (!response.ok) {
    console.error(`API error: ${url}`, response.status, data);

    throw new Error(
      data.error || `${url} failed with status ${response.status}.`
    );
  }

  return data;
}

export default function AdminDashboard() {
  const router = useRouter();

  const [ready, setReady] = useState(false);
  const [tab, setTab] = useState<AdminTab>("legal");

  const [currentRole, setCurrentRole] = useState("");
  const [currentName, setCurrentName] = useState("");
  const [currentUsername, setCurrentUsername] = useState("");
  const [accountPassword, setAccountPassword] = useState("");
  const [accountPasswordConfirm, setAccountPasswordConfirm] = useState("");
  const [savingAccount, setSavingAccount] = useState(false);

  const [docs, setDocs] = useState<LegalDoc[]>([]);
  const [distributor, setDistributor] =
    useState<DistributorContent | null>(null);
  const [users, setUsers] = useState<ProductionUser[]>([]);
  const [closingData, setClosingData] = useState<ApiResponse | null>(null);
  const [closingDate, setClosingDate] = useState(() => {
    const now = new Date();
    const local = new Date(now.getTime() - now.getTimezoneOffset() * 60000);
    return local.toISOString().slice(0, 10);
  });

  const [status, setStatus] = useState("");
  const [loading, setLoading] = useState(false);
  const [creatingUser, setCreatingUser] = useState(false);
  const [editingUserId, setEditingUserId] = useState<string | null>(null);
  const [editingUsername, setEditingUsername] = useState("");
  const [editingPassword, setEditingPassword] = useState("");
  const [editingPasswordConfirm, setEditingPasswordConfirm] = useState("");
  const [savingUserLogin, setSavingUserLogin] = useState(false);

  const [form, setForm] = useState({
    title: "",
    category: "Certification",
    description: "",
    year: new Date().getFullYear().toString(),
    reference: "",
    published: true,
  });

  const [userForm, setUserForm] = useState({
    name: "",
    username: "",
    password: "",
    role: "CHIBHDA_STAFF",
  });

  const isMainAdmin = currentRole === "ADMIN";
  useEffect(() => {
    if (ready && currentRole && currentRole !== "ADMIN") {
      router.replace("/admin/production");
    }
  }, [ready, currentRole, router]);

  const load = useCallback(async () => {
    setLoading(true);
    setStatus("");

    try {
      const auth = await readApiResponse("/api/admin/auth");

      if (!auth.authenticated || !auth.user) {
        router.replace("/admin/login");
        return;
      }

      setCurrentRole(auth.user.role);
      setCurrentName(auth.user.name);
      setCurrentUsername(auth.user.username || "");

      // Staff and Viewer do not load CMS data.
      if (auth.user.role !== "ADMIN") {
        setReady(true);
        return;
      }

      const [legal, dist, userData, productionDashboard] = await Promise.all([
        readApiResponse("/api/admin/legal"),
        readApiResponse("/api/admin/distributor"),
        readApiResponse("/api/admin/production/users"),
        readApiResponse(`/api/admin/production/dashboard?date=${encodeURIComponent(closingDate)}`),
      ]);

      setDocs(legal.docs || []);
      setDistributor(dist.distributor || null);
      setUsers(userData.users || []);
      setClosingData(productionDashboard);

      setReady(true);
    } catch (error) {
      console.error("Admin dashboard loading failed:", error);

      setStatus(
        error instanceof Error
          ? error.message
          : "Unable to load dashboard. Please refresh."
      );

      setReady(true);
    } finally {
      setLoading(false);
    }
  }, [router, closingDate]);

  useEffect(() => {
    const id = window.requestAnimationFrame(() => {
      load();
    });

    return () => window.cancelAnimationFrame(id);
  }, [load]);

  async function logout() {
    try {
      await fetch("/api/admin/auth", {
        method: "DELETE",
      });
    } finally {
      router.replace("/admin/login");
    }
  }

  async function uploadDoc(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setStatus("");

    const fd = new FormData(e.currentTarget);

    Object.entries(form).forEach(([key, value]) => {
      fd.set(key, String(value));
    });

    try {
      const response = await fetch("/api/admin/legal", {
        method: "POST",
        body: fd,
      });

      const text = await response.text();
      let data: ApiResponse = {};

      try {
        data = JSON.parse(text);
      } catch {
        throw new Error("Document API returned an invalid response.");
      }

      if (!response.ok) {
        throw new Error(data.error || "Document upload failed.");
      }

      setStatus("Document added successfully.");

      e.currentTarget.reset();

      setForm({
        title: "",
        category: "Certification",
        description: "",
        year: new Date().getFullYear().toString(),
        reference: "",
        published: true,
      });

      await load();
    } catch (error) {
      setStatus(
        error instanceof Error ? error.message : "Upload failed."
      );
    }
  }

  async function togglePublish(doc: LegalDoc) {
    try {
      const response = await fetch("/api/admin/legal", {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          id: doc.id,
          published: !doc.published,
        }),
      });

      if (!response.ok) {
        throw new Error("Unable to update document.");
      }

      setStatus("Document status updated.");
      await load();
    } catch (error) {
      setStatus(
        error instanceof Error ? error.message : "Update failed."
      );
    }
  }

  async function removeDoc(id: string) {
    if (!confirm("Delete this document?")) return;

    try {
      const response = await fetch(
        `/api/admin/legal?id=${encodeURIComponent(id)}`,
        {
          method: "DELETE",
        }
      );

      if (!response.ok) {
        throw new Error("Unable to delete document.");
      }

      setStatus("Document deleted.");
      await load();
    } catch (error) {
      setStatus(
        error instanceof Error ? error.message : "Delete failed."
      );
    }
  }

  async function saveDistributor(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();

    if (!distributor) return;

    try {
      const response = await fetch("/api/admin/distributor", {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(distributor),
      });

      if (!response.ok) {
        throw new Error("Unable to save distributor page.");
      }

      setStatus("Distributor page saved successfully.");
    } catch (error) {
      setStatus(
        error instanceof Error ? error.message : "Save failed."
      );
    }
  }

  async function createUser(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();

    setStatus("");
    setCreatingUser(true);

    try {
      const response = await fetch("/api/admin/production/users", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(userForm),
      });

      const text = await response.text();
      let data: ApiResponse;

      try {
        data = JSON.parse(text);
      } catch {
        throw new Error("User API returned an invalid response.");
      }

      if (!response.ok) {
        throw new Error(data.error || "Unable to create account.");
      }

      setStatus("Account created successfully!");

      setUserForm({
        name: "",
        username: "",
        password: "",
        role: "CHIBHDA_STAFF",
      });

      await load();
      setTab("users");
    } catch (error) {
      setStatus(
        error instanceof Error
          ? error.message
          : "Unable to create account."
      );
    } finally {
      setCreatingUser(false);
    }
  }

  async function updateAdminAccount(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setStatus("");

    if (accountPassword && accountPassword !== accountPasswordConfirm) {
      setStatus("New password and confirmation do not match.");
      return;
    }

    setSavingAccount(true);
    try {
      const response = await fetch("/api/admin/account", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          username: currentUsername,
          password: accountPassword,
        }),
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(data.error || "Unable to update Admin account.");

      setCurrentUsername(data.user.username);
      setAccountPassword("");
      setAccountPasswordConfirm("");
      setStatus("Admin username/password updated successfully.");
    } catch (error) {
      setStatus(error instanceof Error ? error.message : "Account update failed.");
    } finally {
      setSavingAccount(false);
    }
  }

  function startEditUserLogin(user: ProductionUser) {
    setEditingUserId(user.id);
    setEditingUsername(user.username);
    setEditingPassword("");
    setEditingPasswordConfirm("");
    setStatus("");
  }

  async function saveStaffLogin(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!editingUserId) return;

    if (editingPassword && editingPassword !== editingPasswordConfirm) {
      setStatus("New staff password and confirmation do not match.");
      return;
    }

    setSavingUserLogin(true);
    setStatus("");
    try {
      const response = await fetch("/api/admin/production/users/update", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          userId: editingUserId,
          username: editingUsername,
          password: editingPassword,
        }),
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(data.error || "Unable to update staff login.");

      setUsers((current) => current.map((user) =>
        user.id === editingUserId ? { ...user, username: data.user.username } : user
      ));
      setEditingUserId(null);
      setEditingUsername("");
      setEditingPassword("");
      setEditingPasswordConfirm("");
      setStatus("Staff username/password updated successfully.");
    } catch (error) {
      setStatus(error instanceof Error ? error.message : "Unable to update staff login.");
    } finally {
      setSavingUserLogin(false);
    }
  }

  function roleLabel(role: ProductionUser["role"]) {
    const labels: Record<ProductionUser["role"], string> = {
      ADMIN: "Main Admin",
      CHIBHDA_STAFF: "Chibhda Staff",
      RAJKOT_STAFF: "Rajkot Staff",
      PRODUCTION_VIEWER: "Viewer Admin",
    };

    return labels[role] || role;
  }

  if (!ready) {
    return (
      <div className="grid min-h-[100svh] place-items-center text-muted">
        Loading…
      </div>
    );
  }

  // Production users will receive their own dashboard in the next step.
  if (!isMainAdmin) {
    return (
      <div className="grid min-h-[100svh] place-items-center bg-paper-2 text-muted">
        Loading Production Dashboard...
      </div>
    );
  }

  return (
    <div className="min-h-[100svh] bg-paper-2">

      <header className="border-b border-ink/8 bg-paper">
        <div className="container-page flex flex-col gap-5 py-5 sm:flex-row sm:items-center sm:justify-between">
          <div className="min-w-0">
            <p className="text-[0.68rem] tracking-[0.18em] uppercase text-muted">
              Bistar Admin
            </p>

            <h1 className="font-serif text-2xl sm:text-3xl">
              Management Panel
            </h1>

            <p className="mt-1 text-xs text-muted">
              Signed in as {currentName} · Main Admin
            </p>
          </div>

          <div className="flex w-full flex-col gap-2 sm:w-auto sm:flex-row sm:items-center">
            <button
              type="button"
              onClick={() => router.push("/admin/production")}
              className="magnetic btn-pink focus-ring w-full !py-3 !px-4 text-sm sm:w-auto"
            >
              Production Dashboard →
            </button>

            <button
              type="button"
              onClick={logout}
              className="magnetic btn-light focus-ring w-full !py-3 !px-4 text-sm sm:w-auto"
            >
              Sign out
            </button>
          </div>
        </div>
      </header>


      <main className="container-page py-8">
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => {
              setTab("legal");
              setStatus("");
            }}
            className={`rounded-full px-4 py-2 text-sm ${tab === "legal"
              ? "bg-ink text-paper"
              : "border border-ink/15"
              }`}
          >
            Legal documents
          </button>

          <button
            type="button"
            onClick={() => {
              setTab("distributor");
              setStatus("");
            }}
            className={`rounded-full px-4 py-2 text-sm ${tab === "distributor"
              ? "bg-ink text-paper"
              : "border border-ink/15"
              }`}
          >
            Distributor page
          </button>

          <button
            type="button"
            onClick={() => {
              setTab("media");
              setStatus("");
            }}
            className={`rounded-full px-4 py-2 text-sm ${tab === "media"
              ? "bg-ink text-paper"
              : "border border-ink/15"
              }`}
          >
            Media Management
          </button>

          <button
            type="button"
            onClick={() => {
              setTab("users");
              setStatus("");
            }}
            className={`rounded-full px-4 py-2 text-sm ${tab === "users"
              ? "bg-ink text-paper"
              : "border border-ink/15"
              }`}
          >
            User Management
          </button>

          <button
            type="button"
            onClick={() => {
              setTab("products");
              setStatus("");
            }}
            className={`rounded-full px-4 py-2 text-sm ${tab === "products"
              ? "bg-ink text-paper"
              : "border border-ink/15"
              }`}
          >
            Product Management
          </button>

          <button
            type="button"
            onClick={() => {
              setTab("closing");
              setStatus("");
            }}
            className={`rounded-full px-4 py-2 text-sm ${tab === "closing"
              ? "bg-ink text-paper"
              : "border border-ink/15"
              }`}
          >
            Daily Closing
          </button>

          <button
            type="button"
            onClick={() => router.push("/admin/production/reports")}
            className="rounded-full border border-ink/15 px-4 py-2 text-sm transition hover:bg-pink-100 hover:text-rewake"
          >
            Monthly PDF Reports ↓
          </button>

          <button
            type="button"
            onClick={() => router.push("/admin/employees")}
            className="rounded-full border border-ink/15 px-4 py-2 text-sm transition hover:bg-pink-100 hover:text-rewake"
          >
            Employee Management →
          </button>
        </div>

        {status ? (
          <p className="mt-4 text-sm text-rewake" role="status">
            {status}
          </p>
        ) : null}

        {loading ? (
          <p className="mt-4 text-sm text-muted">
            Refreshing dashboard…
          </p>
        ) : null}

        {/* LEGAL DOCUMENTS */}
        {tab === "legal" ? (
          <div className="mt-8 grid gap-8 lg:grid-cols-[0.9fr_1.1fr]">
            <form
              onSubmit={uploadDoc}
              className="space-y-4 rounded-[1.4rem] border border-ink/8 bg-paper p-6"
            >
              <h2 className="font-serif text-2xl">
                Add document
              </h2>

              <input
                placeholder="Title"
                value={form.title}
                onChange={(e) =>
                  setForm({ ...form, title: e.target.value })
                }
                required
              />

              <input
                placeholder="Category"
                value={form.category}
                onChange={(e) =>
                  setForm({ ...form, category: e.target.value })
                }
              />

              <input
                placeholder="Year"
                value={form.year}
                onChange={(e) =>
                  setForm({ ...form, year: e.target.value })
                }
              />

              <input
                placeholder="Reference number (optional)"
                value={form.reference}
                onChange={(e) =>
                  setForm({ ...form, reference: e.target.value })
                }
              />

              <textarea
                placeholder="Short description"
                value={form.description}
                onChange={(e) =>
                  setForm({ ...form, description: e.target.value })
                }
              />

              <label className="flex items-center gap-2 text-sm">
                <input
                  type="checkbox"
                  checked={form.published}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      published: e.target.checked,
                    })
                  }
                />
                Published
              </label>

              <input
                name="file"
                type="file"
                accept=".pdf,.png,.jpg,.jpeg,.webp"
                required
              />

              <button
                type="submit"
                className="magnetic btn-pink focus-ring"
              >
                Upload
              </button>
            </form>

            <div className="space-y-3">
              <h2 className="font-serif text-2xl">
                Existing documents
              </h2>

              {docs.length === 0 ? (
                <p className="text-sm text-muted">
                  No documents found.
                </p>
              ) : null}

              {docs.map((doc) => (
                <article
                  key={doc.id}
                  className="rounded-[1.2rem] border border-ink/8 bg-paper p-5"
                >
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <p className="text-xs uppercase tracking-[0.16em] text-muted">
                        {doc.category} ·{" "}
                        {doc.published ? "Published" : "Draft"}
                      </p>

                      <h3 className="mt-1 font-display text-lg">
                        {doc.title}
                      </h3>

                      <p className="mt-1 text-sm text-ink-soft">
                        {doc.description}
                      </p>
                    </div>

                    <div className="flex flex-wrap gap-3">
                      <button
                        type="button"
                        className="text-sm underline"
                        onClick={() => togglePublish(doc)}
                      >
                        {doc.published ? "Unpublish" : "Publish"}
                      </button>

                      <button
                        type="button"
                        className="text-sm text-bistar underline"
                        onClick={() => removeDoc(doc.id)}
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          </div>
        ) : null}

        {/* DISTRIBUTOR PAGE */}
        {tab === "distributor" ? (
          distributor ? (
            <form
              onSubmit={saveDistributor}
              className="mt-8 max-w-xl space-y-4 rounded-[1.4rem] border border-ink/8 bg-paper p-6"
            >
              <h2 className="font-serif text-2xl">
                Distributor QR page
              </h2>

              <p className="text-sm text-muted">
                Public URL: <code className="text-ink">/d</code>
              </p>

              {(
                [
                  ["heading", "Heading"],
                  ["copy", "Supporting text"],
                  ["phone", "Phone display"],
                  ["phoneHref", "Phone link"],
                  ["email", "Email"],
                  ["ctaLabel", "Enquiry CTA label"],
                  ["note", "Footer note"],
                ] as const
              ).map(([key, label]) => (
                <label key={key} className="block">
                  <span className="text-xs uppercase tracking-[0.14em] text-muted">
                    {label}
                  </span>

                  {key === "copy" ? (
                    <textarea
                      className="mt-1"
                      value={distributor[key]}
                      onChange={(e) =>
                        setDistributor({
                          ...distributor,
                          [key]: e.target.value,
                        })
                      }
                    />
                  ) : (
                    <input
                      className="mt-1"
                      value={distributor[key]}
                      onChange={(e) =>
                        setDistributor({
                          ...distributor,
                          [key]: e.target.value,
                        })
                      }
                    />
                  )}
                </label>
              ))}

              <button
                type="submit"
                className="magnetic btn-pink focus-ring"
              >
                Save distributor page
              </button>
            </form>
          ) : (
            <p className="mt-8 text-sm text-muted">
              Distributor information is unavailable.
            </p>
          )
        ) : null}

        {/* PRODUCT MANAGEMENT */}
        {tab === "products" ? (
          <div className="mt-8">
            <ProductsPanel role={currentRole} />
          </div>
        ) : null}

        {/* MEDIA MANAGEMENT */}
        {tab === "media" ? <MediaPanel /> : null}

        {/* DAILY CLOSING */}
        {tab === "closing" ? (
          <div className="mt-8 space-y-4">
            <div className="flex flex-wrap items-end justify-between gap-3">
              <div>
                <h2 className="font-serif text-2xl">Daily Closing</h2>
                <p className="mt-1 text-sm text-muted">
                  Review daily production, transfers, sales and closing stock.
                </p>
              </div>

              <label className="text-sm">
                Closing date
                <input
                  className="mt-1 block"
                  type="date"
                  value={closingDate}
                  onChange={(event) => setClosingDate(event.target.value)}
                />
              </label>
            </div>

            {closingData ? (
              <DailyClosingPanel
                data={closingData}
                date={closingDate}
                onComplete={load}
              />
            ) : (
              <div className="rounded-xl border border-ink/10 bg-paper p-5 text-sm text-muted">
                Production dashboard data is not available. Refresh the page
                or check /api/admin/production/dashboard.
              </div>
            )}
          </div>
        ) : null}

        {/* USER MANAGEMENT */}
        {tab === "users" ? (
          <div className="mt-8 space-y-8">
            <form
              onSubmit={updateAdminAccount}
              className="max-w-2xl space-y-4 rounded-[1.4rem] border border-ink/8 bg-paper p-6"
            >
              <div>
                <h2 className="font-serif text-2xl">Main Admin Account</h2>
                <p className="mt-1 text-sm text-muted">Change your own Admin username or password.</p>
              </div>
              <label className="block text-sm">
                Admin Username
                <input
                  className="mt-2"
                  value={currentUsername}
                  onChange={(e) => setCurrentUsername(e.target.value)}
                  minLength={3}
                  maxLength={32}
                  autoComplete="username"
                  required
                />
              </label>
              <label className="block text-sm">
                New Password <span className="text-muted">(leave blank to keep current password)</span>
                <input
                  className="mt-2"
                  type="password"
                  value={accountPassword}
                  onChange={(e) => setAccountPassword(e.target.value)}
                  minLength={8}
                  autoComplete="new-password"
                  placeholder="Minimum 8 characters"
                />
              </label>
              <label className="block text-sm">
                Confirm New Password
                <input
                  className="mt-2"
                  type="password"
                  value={accountPasswordConfirm}
                  onChange={(e) => setAccountPasswordConfirm(e.target.value)}
                  minLength={8}
                  autoComplete="new-password"
                  placeholder="Re-enter new password"
                />
              </label>
              <button
                type="submit"
                disabled={savingAccount}
                className="magnetic btn-pink focus-ring disabled:opacity-50"
              >
                {savingAccount ? "Saving…" : "Save Admin Account"}
              </button>
            </form>

            <div className="grid gap-8 lg:grid-cols-[0.8fr_1.2fr]">
              <form
                onSubmit={createUser}
                className="space-y-4 rounded-[1.4rem] border border-ink/8 bg-paper p-6"
              >
                <h2 className="font-serif text-2xl">
                  Create account
                </h2>

                <p className="text-sm text-muted">
                  Create staff and read-only accounts for Production Management.
                </p>

                <label className="block text-sm">
                  Full name

                  <input
                    className="mt-2"
                    value={userForm.name}
                    onChange={(e) =>
                      setUserForm({
                        ...userForm,
                        name: e.target.value,
                      })
                    }
                    placeholder="Employee name"
                    required
                  />
                </label>

                <label className="block text-sm">
                  Username

                  <input
                    className="mt-2"
                    value={userForm.username}
                    onChange={(e) =>
                      setUserForm({
                        ...userForm,
                        username: e.target.value,
                      })
                    }
                    placeholder="e.g. chibhda"
                    autoComplete="off"
                    required
                  />
                </label>

                <label className="block text-sm">
                  Password

                  <input
                    className="mt-2"
                    type="password"
                    minLength={8}
                    value={userForm.password}
                    onChange={(e) =>
                      setUserForm({
                        ...userForm,
                        password: e.target.value,
                      })
                    }
                    placeholder="Minimum 8 characters"
                    autoComplete="new-password"
                    required
                  />
                </label>

                <label className="block text-sm">
                  Account role

                  <select
                    className="mt-2 w-full"
                    value={userForm.role}
                    onChange={(e) =>
                      setUserForm({
                        ...userForm,
                        role: e.target.value,
                      })
                    }
                  >
                    <option value="CHIBHDA_STAFF">
                      Chibhda Staff
                    </option>

                    <option value="RAJKOT_STAFF">
                      Rajkot Staff
                    </option>

                    <option value="PRODUCTION_VIEWER">
                      Viewer Admin
                    </option>
                  </select>
                </label>

                <button
                  type="submit"
                  disabled={creatingUser}
                  className="magnetic btn-pink focus-ring disabled:opacity-50"
                >
                  {creatingUser ? "Creating…" : "Create account"}
                </button>
              </form>

              <div className="space-y-3">
                <h2 className="font-serif text-2xl">
                  Existing accounts
                </h2>

                {users.length === 0 ? (
                  <p className="text-sm text-muted">
                    No accounts found.
                  </p>
                ) : null}

                {users.map((user) => (
                  <article
                    key={user.id}
                    className="rounded-[1.2rem] border border-ink/8 bg-paper p-5"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div>
                        <h3 className="font-semibold">
                          {user.name}
                        </h3>

                        <p className="text-sm text-muted">
                          @{user.username}
                        </p>

                        <p className="mt-1 text-xs text-muted">
                          {roleLabel(user.role)}
                        </p>
                      </div>

                      <span
                        className={`rounded-full px-3 py-1 text-xs ${user.isActive
                          ? "bg-green-100 text-green-800"
                          : "bg-red-100 text-red-800"
                          }`}
                      >
                        {user.isActive ? "Active" : "Inactive"}
                      </span>
                      <button
                        type="button"
                        onClick={() => editingUserId === user.id ? setEditingUserId(null) : startEditUserLogin(user)}
                        className="magnetic btn-pink focus-ring"
                      >
                        {editingUserId === user.id ? "Cancel Edit" : "Edit Login"}
                      </button>
                    </div>

                    {editingUserId === user.id ? (
                      <form onSubmit={saveStaffLogin} className="mt-4 grid gap-3 rounded-xl border border-ink/10 bg-paper-2 p-4">
                        <label className="block text-sm">
                          Staff Username
                          <input
                            className="mt-2"
                            value={editingUsername}
                            onChange={(e) => setEditingUsername(e.target.value)}
                            minLength={3}
                            maxLength={32}
                            autoComplete="off"
                            required
                          />
                        </label>
                        <label className="block text-sm">
                          New Password <span className="text-muted">(leave blank to keep current)</span>
                          <input
                            className="mt-2"
                            type="password"
                            value={editingPassword}
                            onChange={(e) => setEditingPassword(e.target.value)}
                            minLength={8}
                            autoComplete="new-password"
                            placeholder="Minimum 8 characters"
                          />
                        </label>
                        <label className="block text-sm">
                          Confirm New Password
                          <input
                            className="mt-2"
                            type="password"
                            value={editingPasswordConfirm}
                            onChange={(e) => setEditingPasswordConfirm(e.target.value)}
                            minLength={8}
                            autoComplete="new-password"
                            placeholder="Re-enter new password"
                          />
                        </label>
                        <div>
                          <button type="submit" disabled={savingUserLogin} className="magnetic btn-pink focus-ring disabled:opacity-50">
                            {savingUserLogin ? "Saving…" : "Save Staff Login"}
                          </button>
                        </div>
                      </form>
                    ) : null}

                    <p className="mt-3 text-xs text-muted">
                      Created:{" "}
                      {new Date(user.createdAt).toLocaleDateString()}
                    </p>
                  </article>
                ))}
              </div>
            </div>
          </div>
        ) : null}
      </main>
    </div>
  );
}
