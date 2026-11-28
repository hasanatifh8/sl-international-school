"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { nav, school } from "@/lib/site";

export default function Header() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
  }, [open]);

  const isActive = (href: string) => (href === "/" ? pathname === "/" : pathname.startsWith(href));
  const close = () => setOpen(false);

  return (
    <header className="header">
      <div className="wrap">
        <Link href="/" className="brand" onClick={close}>
          <Image src="/images/logo.png" alt={`${school.name} logo`} width={128} height={128} priority />
          <div>
            <div className="brand-name">{school.name}</div>
            <div className="brand-place">{school.place}</div>
          </div>
        </Link>

        <button className="menu-toggle" aria-label={open ? "Close menu" : "Open menu"} aria-expanded={open} onClick={() => setOpen(!open)}>
          {open ? "✕" : "☰"}
        </button>
        {open && <div className="nav-backdrop" onClick={close} />}

        <nav className={`nav ${open ? "open" : ""}`} aria-label="Main">
          {nav.map((item) =>
            item.children ? (
              <div key={item.label} className={`nav-group ${item.children.some((c) => isActive(c.href)) ? "active" : ""}`}>
                <button type="button" aria-haspopup="true">{item.label} <span aria-hidden="true">▾</span></button>
                <div className="nav-menu">
                  {item.children.map((c) => (
                    <Link key={c.href} href={c.href} onClick={close}>{c.label}</Link>
                  ))}
                </div>
              </div>
            ) : (
              <Link key={item.href} href={item.href} className={isActive(item.href) ? "active" : ""} onClick={close}>
                {item.label}
              </Link>
            ),
          )}
          <Link href="/admission#enquiry" className="btn btn-gold btn-sm" onClick={close}>Apply Now</Link>
        </nav>
      </div>
    </header>
  );
}
