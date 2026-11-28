"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

export default function LoginForm({ configured }: { configured: boolean }) {
  const router = useRouter();
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setBusy(true);
    setError("");
    const password = new FormData(e.currentTarget).get("password");
    const res = await fetch("/api/admin/session", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ password }),
    });
    const json = await res.json().catch(() => ({}));
    setBusy(false);
    if (!res.ok) return setError(json.error || "Login failed.");
    router.refresh();
  }

  return (
    <div className="wrap login-box">
      <form className="form-card" onSubmit={onSubmit}>
        <h2 className="h2" style={{ fontSize: "1.6rem" }}>🔒 School Admin</h2>
        <p style={{ color: "var(--muted)" }}>Log in to post notices, upload photos and see admission enquiries.</p>
        {!configured && <div className="alert error">Admin password is not set up yet. Add ADMIN_PASSWORD (8+ characters) to the server environment.</div>}
        {error && <div className="alert error" role="alert">{error}</div>}
        <div className="field" style={{ marginBottom: 18 }}>
          <label htmlFor="password">Password</label>
          <input id="password" name="password" type="password" required autoComplete="current-password" autoFocus />
        </div>
        <button className="btn btn-navy" style={{ width: "100%" }} disabled={busy || !configured}>
          {busy ? "Logging in…" : "Log In"}
        </button>
      </form>
    </div>
  );
}
