"use client";

/** Last-resort error page if the root layout itself fails. It cannot use the site's styles. */
export default function GlobalError({ retry }: { error: unknown; retry: () => void }) {
  return (
    <html lang="en">
      <body style={{ fontFamily: "system-ui, sans-serif", textAlign: "center", padding: "80px 20px", color: "#0d2b6b" }}>
        <title>Something went wrong</title>
        <h1>Something went wrong</h1>
        <p style={{ color: "#5b6475" }}>The website could not be loaded right now. Please try again in a moment.</p>
        <button
          onClick={() => retry()}
          style={{ padding: "12px 24px", borderRadius: 999, border: 0, background: "#0d2b6b", color: "#fff", fontWeight: 700, cursor: "pointer" }}
        >
          Try Again
        </button>
      </body>
    </html>
  );
}
