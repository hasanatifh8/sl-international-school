import type { Metadata } from "next";
import { Montserrat, Noto_Sans } from "next/font/google";
import Link from "next/link";
import { connection } from "next/server";
import { Suspense } from "react";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { listNotices, tryLoad } from "@/lib/data";
import { school, telHref } from "@/lib/site";
import "./globals.css";

const montserrat = Montserrat({ subsets: ["latin"], weight: ["600", "700", "800"], variable: "--font-montserrat" });
const noto = Noto_Sans({ subsets: ["latin", "devanagari"], weight: ["400", "500", "600", "700"], variable: "--font-noto" });

/**
 * The site's public address, used for share previews. SITE_URL if set (e.g. your own domain);
 * otherwise the production address Vercel provides automatically.
 */
function siteUrl() {
  const url = process.env.SITE_URL || process.env.NEXT_PUBLIC_SITE_URL;
  if (url) return url;
  const vercel = process.env.VERCEL_PROJECT_PRODUCTION_URL;
  return vercel ? `https://${vercel}` : "http://localhost:3000";
}

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl()),
  title: { default: `${school.name} — ${school.place}`, template: `%s | ${school.name}` },
  description: `${school.name}, ${school.place}. ${school.motto.join(" • ")}. Admissions, notices, gallery and contact details.`,
  openGraph: { images: ["/images/campus-front.jpg"] },
};

const defaultTickerItem = { href: "/admission", text: `Admissions open for session ${school.admissionSession} — submit your enquiry online` };

async function LiveTicker() {
  await connection();
  const notices = (await tryLoad("ticker notices", () => listNotices({ limit: 8 }))) ?? [];
  return <Ticker items={notices.length ? notices.map((n) => ({ href: `/notices#${n.id}`, text: n.title })) : [defaultTickerItem]} />;
}

function Ticker({ items }: { items: { href: string; text: string }[] }) {
  return (
    <div className="ticker" aria-label="Latest notices">
      <div className="wrap">
        <div className="ticker-label"><span className="dot" />Latest</div>
        <div className="ticker-track">
          <div className="ticker-items">
            {items.map((i, k) => (
              <Link key={k} href={i.href}>{i.text}</Link>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={`${montserrat.variable} ${noto.variable}`}>
      <body>
        <div className="topbar">
          <div className="wrap">
            <div className="topbar-info">
              <span>📍 {school.place}</span>
              {school.phones.length > 0 && (
                <span>📞 {school.phones.map((p, i) => <span key={p}>{i > 0 && " / "}<a href={telHref(p)}>{p}</a></span>)}</span>
              )}
              {school.email && <span className="hide-sm">✉️ <a href={`mailto:${school.email}`}>{school.email}</a></span>}
              <span className="hide-sm">🕗 {school.timings}</span>
            </div>
            <div className="topbar-links">
              <Link href="/notices">Notices</Link>
              <Link href="/admission" className="admit">Admission Enquiry</Link>
            </div>
          </div>
        </div>
        <Header />
        <Suspense fallback={<Ticker items={[defaultTickerItem]} />}>
          <LiveTicker />
        </Suspense>
        <main>{children}</main>
        <Footer />
        {school.whatsapp && (
          <a className="float-wa" href={`https://wa.me/${school.whatsapp}`} target="_blank" rel="noopener" aria-label="Chat on WhatsApp">
            <svg width="30" height="30" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M17.47 14.38c-.3-.15-1.75-.86-2.02-.96-.27-.1-.47-.15-.67.15-.2.3-.77.96-.94 1.16-.17.2-.35.22-.64.07-.3-.15-1.25-.46-2.38-1.47-.88-.79-1.47-1.76-1.65-2.06-.17-.3-.02-.46.13-.6.13-.14.3-.35.45-.52.15-.18.2-.3.3-.5.1-.2.05-.37-.03-.52-.07-.15-.67-1.61-.91-2.2-.24-.58-.49-.5-.67-.51h-.57c-.2 0-.52.07-.79.37-.27.3-1.04 1.02-1.04 2.48s1.07 2.88 1.21 3.08c.15.2 2.1 3.2 5.08 4.49.71.31 1.26.49 1.7.63.71.22 1.36.19 1.87.12.57-.09 1.75-.72 2-1.41.25-.69.25-1.29.17-1.41-.07-.12-.27-.2-.57-.35M12.05 21.5h-.01a9.4 9.4 0 0 1-4.8-1.32l-.34-.2-3.57.94.95-3.48-.22-.36a9.4 9.4 0 0 1-1.44-5.02c0-5.2 4.24-9.43 9.44-9.43 2.52 0 4.89.98 6.67 2.77a9.37 9.37 0 0 1 2.76 6.67c0 5.2-4.24 9.43-9.44 9.43M20.08 3.9A11.3 11.3 0 0 0 12.05.58C5.79.58.7 5.66.7 11.92c0 2 .52 3.95 1.52 5.67L.6 23.42l5.97-1.57a11.3 11.3 0 0 0 5.42 1.38h.01c6.25 0 11.34-5.08 11.34-11.34 0-3.03-1.18-5.88-3.32-8.02" /></svg>
          </a>
        )}
        <Link href="/admission" className="btn btn-red float-enquire">✍️ Enquire Now</Link>
      </body>
    </html>
  );
}
