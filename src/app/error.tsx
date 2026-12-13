"use client";

import Link from "next/link";
import { useEffect } from "react";

/** Shown inside the normal header/footer if a page fails unexpectedly (e.g. the database is down). */
export default function ErrorPage({ error, retry }: { error: unknown; retry: () => void }) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <section className="section">
      <div className="wrap" style={{ maxWidth: 640, textAlign: "center" }}>
        <h1 className="h2">Something went wrong</h1>
        <p style={{ color: "var(--muted)" }}>
          This page could not be loaded right now. Please try again in a moment. If it keeps happening, call the school office.
        </p>
        <div style={{ display: "flex", gap: 10, justifyContent: "center", flexWrap: "wrap" }}>
          <button className="btn btn-navy" onClick={() => retry()}>Try Again</button>
          <Link href="/" className="btn btn-ghost">Go to Home Page</Link>
        </div>
      </div>
    </section>
  );
}
