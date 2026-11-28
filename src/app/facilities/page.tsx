import Image from "next/image";
import { Banner } from "@/components/Bits";
import { facilities } from "@/lib/site";

export const metadata = { title: "Facilities" };

export default function Facilities() {
  return (
    <>
      <Banner title="Our Facilities" image="/images/playground-aerial.jpg" crumb="Facilities" />
      <section className="section">
        <div className="wrap">
          <div className="section-head">
            <span className="eyebrow">Campus &amp; Infrastructure</span>
            <h2>Built for Learning, Play and Growth</h2>
            <div className="rule" />
          </div>
          <div style={{ display: "grid", gap: 60 }}>
            {facilities.map((f, i) => (
              <div className="split" key={f.title} style={{ direction: i % 2 ? "rtl" : "ltr" }}>
                <div className="split-media" style={{ direction: "ltr" }}>
                  <Image className="main" src={f.image} alt={f.title} width={1600} height={1200} sizes="(max-width: 860px) 100vw, 50vw" />
                </div>
                <div style={{ direction: "ltr" }}>
                  <div style={{ fontSize: "2.4rem" }} aria-hidden="true">{f.icon}</div>
                  <h2 className="h2">{f.title}</h2>
                  <div className="rule left" />
                  <p style={{ fontSize: "1.08rem", color: "var(--muted)" }}>{f.text}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
