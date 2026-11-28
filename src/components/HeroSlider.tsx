"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { heroSlides, school } from "@/lib/site";

export default function HeroSlider() {
  const [i, setI] = useState(0);

  useEffect(() => {
    const t = setInterval(() => setI((v) => (v + 1) % heroSlides.length), 6000);
    return () => clearInterval(t);
  }, [i]);

  const s = heroSlides[i];
  return (
    <section className="hero" aria-roledescription="carousel">
      {heroSlides.map((slide, k) => (
        <div key={slide.src} className={`hero-slide ${k === i ? "on" : ""}`} aria-hidden={k !== i}>
          <Image src={slide.src} alt="" fill priority={k === 0} sizes="100vw" />
        </div>
      ))}
      <div className="hero-content">
        <div className="wrap" style={{ width: "100%" }}>
          <div className="hero-text" key={i}>
            <span className="hero-badge">🎓 Admissions Open {school.admissionSession}</span>
            <h1>{s.title}</h1>
            <p className="hero-sub">{s.text}</p>
            <div className="hero-actions">
              <Link href="/admission#enquiry" className="btn btn-gold">Admission Enquiry →</Link>
              <Link href="/about" className="btn btn-outline">Discover Our School</Link>
            </div>
          </div>
        </div>
      </div>
      <div className="hero-dots">
        {heroSlides.map((_, k) => (
          <button key={k} className={k === i ? "on" : ""} aria-label={`Show slide ${k + 1}`} onClick={() => setI(k)} />
        ))}
      </div>
    </section>
  );
}
