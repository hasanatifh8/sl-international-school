"use client";

import Image from "next/image";
import { useCallback, useEffect, useState } from "react";

export type Photo = { src: string; caption: string; category: string };

export default function Gallery({
  photos,
  categories,
  preview = false,
}: {
  photos: Photo[];
  categories?: string[];
  preview?: boolean;
}) {
  const [filter, setFilter] = useState("All");
  const [open, setOpen] = useState<number | null>(null);
  const shown = filter === "All" ? photos : photos.filter((p) => p.category === filter);

  const move = useCallback(
    (d: number) => setOpen((o) => (o === null ? o : (o + d + shown.length) % shown.length)),
    [shown.length],
  );

  useEffect(() => {
    if (open === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(null);
      if (e.key === "ArrowRight") move(1);
      if (e.key === "ArrowLeft") move(-1);
    };
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [open, move]);

  const current = open !== null ? shown[open] : null;

  return (
    <>
      {categories && (
        <div className="filter-bar" role="tablist">
          {["All", ...categories].map((c) => (
            <button key={c} role="tab" aria-selected={filter === c} className={filter === c ? "on" : ""} onClick={() => setFilter(c)}>
              {c}
            </button>
          ))}
        </div>
      )}
      <div className={`gallery-grid ${preview ? "preview" : ""}`}>
        {shown.map((p, k) => (
          <button key={p.src} className="g-item" onClick={() => setOpen(k)} aria-label={`Open photo: ${p.caption}`}>
            <Image
              src={p.src}
              alt={p.caption}
              fill
              sizes={preview && k === 0 ? "(max-width: 860px) 100vw, 50vw" : "(max-width: 860px) 50vw, 25vw"}
              unoptimized={p.src.startsWith("/api/")}
            />
            <figcaption>{p.caption}</figcaption>
          </button>
        ))}
      </div>
      {current && (
        <div className="lightbox" role="dialog" aria-modal="true" aria-label={current.caption} onClick={() => setOpen(null)}>
          <button className="lb-btn lb-close" aria-label="Close" onClick={() => setOpen(null)}>✕</button>
          <button className="lb-btn lb-prev" aria-label="Previous photo" onClick={(e) => { e.stopPropagation(); move(-1); }}>‹</button>
          <figure onClick={(e) => e.stopPropagation()}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={current.src} alt={current.caption} />
            <figcaption>{current.caption} · {open! + 1} / {shown.length}</figcaption>
          </figure>
          <button className="lb-btn lb-next" aria-label="Next photo" onClick={(e) => { e.stopPropagation(); move(1); }}>›</button>
        </div>
      )}
    </>
  );
}
