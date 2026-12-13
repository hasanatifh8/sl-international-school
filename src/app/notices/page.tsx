import Link from "next/link";
import { connection } from "next/server";
import { Suspense } from "react";
import { Banner, DateChip, NoticeTags, pdfUrl } from "@/components/Bits";
import { formatDate, listNotices, NOTICE_CATEGORIES, tryLoad } from "@/lib/data";

export const metadata = { title: "Notice Board" };

type Params = Promise<{ category?: string }>;

export default function Notices({ searchParams }: { searchParams: Params }) {
  return (
    <>
      <Banner title="Notice Board" image="/images/administration-office.jpg" />
      <section className="section alt">
        <Suspense fallback={<div className="wrap empty">Loading notices…</div>}>
          <NoticeList searchParams={searchParams} />
        </Suspense>
      </section>
    </>
  );
}

async function NoticeList({ searchParams }: { searchParams: Params }) {
  await connection();
  const { category } = await searchParams;
  const all = await tryLoad("notice board", () => listNotices());
  if (!all) {
    return (
      <div className="wrap">
        <div className="side-box empty" role="alert">
          The notice board could not be loaded right now. Please <Link href="/notices">refresh the page</Link> in a moment.
        </div>
      </div>
    );
  }
  const shown = category ? all.filter((n) => n.category === category) : all;

  return (
        <div className="wrap notices-layout">
          <div>
            {shown.length === 0 && (
              <div className="side-box empty">
                {category ? `No ${category.toLowerCase()} notices right now.` : "No notices at the moment. Please check back soon."}
              </div>
            )}
            {shown.map((n) => (
              <article key={n.id} id={n.id} className={`notice-card ${n.pinned ? "pinned" : ""}`} style={{ scrollMarginTop: 110 }}>
                <DateChip date={n.date} />
                <div style={{ flex: 1, minWidth: 0 }}>
                  <h3>{n.title}</h3>
                  <div className="notice-meta">
                    <NoticeTags n={n} />
                    <span>· {formatDate(n.date)}</span>
                  </div>
                  {n.body && <p className="body">{n.body}</p>}
                  {n.pdf && (
                    <div className="actions">
                      <a className="btn btn-navy btn-sm" href={pdfUrl(n)} target="_blank" rel="noopener">📄 View PDF</a>
                      <a className="btn btn-ghost btn-sm" href={pdfUrl(n)} download={n.pdf.name}>⬇ Download ({Math.max(1, Math.round(n.pdf.size / 1024))} KB)</a>
                    </div>
                  )}
                </div>
              </article>
            ))}
          </div>
          <aside>
            <div className="side-box">
              <h4>Categories</h4>
              <ul className="cat-list">
                <li><Link href="/notices" className={!category ? "on" : ""}>All Notices <b>{all.length}</b></Link></li>
                {NOTICE_CATEGORIES.map((c) => (
                  <li key={c}>
                    <Link href={`/notices?category=${c}`} className={category === c ? "on" : ""}>
                      {c} <b>{all.filter((n) => n.category === c).length}</b>
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
            <div className="admit-card" style={{ padding: 26 }}>
              <h3 style={{ fontSize: "1.3rem" }}>Admissions Open</h3>
              <p>Submit your enquiry online and we will call you back.</p>
              <Link href="/admission#enquiry" className="btn btn-gold btn-sm">Enquire Now →</Link>
            </div>
          </aside>
        </div>
  );
}
