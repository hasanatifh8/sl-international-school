import Image from "next/image";
import Link from "next/link";
import { fileUrl, formatDate, isNew, type Notice } from "@/lib/shared";

export function Banner({ title, image = "/images/campus-panorama.jpg", crumb }: { title: string; image?: string; crumb?: string }) {
  return (
    <section className="banner">
      <Image src={image} alt="" fill sizes="100vw" priority />
      <div className="wrap">
        <h1>{title}</h1>
        <div className="crumbs"><Link href="/">Home</Link> / {crumb ?? title}</div>
      </div>
    </section>
  );
}

export function DateChip({ date }: { date: string }) {
  const d = new Date(date + "T00:00:00");
  return (
    <div className="date-chip" aria-label={formatDate(date)}>
      <b>{d.toLocaleString("en-IN", { month: "short" })}</b>
      <span>{d.getDate()}</span>
      <small>{d.getFullYear()}</small>
    </div>
  );
}

export function NoticeTags({ n }: { n: Notice }) {
  return (
    <>
      {isNew(n) && <span className="tag new">NEW</span>}
      {n.pinned && <span className="tag pin">📌 Important</span>}
      <span className="tag">{n.category}</span>
      {n.pdf && <span className="tag pdf">PDF</span>}
    </>
  );
}

export const pdfUrl = (n: Notice) => (n.pdf ? `${fileUrl(n.pdf.key)}?name=${encodeURIComponent(n.pdf.name)}` : "");

export const initials = (name: string) =>
  name.split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w[0]!.toUpperCase()).join("");

export function Avatar({ name, photo, large }: { name: string; photo?: string; large?: boolean }) {
  if (photo) {
    return <Image className={`avatar ${large ? "lg" : ""}`} src={photo} alt={name} width={large ? 400 : 168} height={large ? 400 : 168} />;
  }
  return <div className={`avatar ${large ? "lg" : ""}`} aria-hidden="true">{initials(name)}</div>;
}
