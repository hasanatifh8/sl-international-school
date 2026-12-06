import Image from "next/image";
import Link from "next/link";
import { Banner } from "@/components/Bits";
import { school, telHref } from "@/lib/site";

export const metadata = { title: "About Us" };

export default function About() {
  return (
    <>
      <Banner title="About Our School" image="/images/campus-front.jpg" crumb="About Us" />
      <section className="section">
        <div className="wrap split">
          <div>
            <span className="eyebrow">Who We Are</span>
            <h2 className="h2">{school.name}</h2>
            <div className="rule left" />
            <p>
              S.L. International School, {school.place}, was established with a clear purpose: to bring quality, modern education within
              reach of families in our region. Our campus combines a spacious, well-designed building with large open grounds, gardens and
              sports facilities, giving children room to learn and grow.
            </p>
            <p>
              We follow a balanced approach where academics, discipline and co-curricular activities go hand in hand. Daily morning
              assembly, national day celebrations, cultural programmes, sports and competitions are part of school life, helping students
              become confident, responsible citizens.
            </p>
            <div className="motto">{school.motto.map((m) => <span key={m}>{m}</span>)}</div>
            <dl className="school-info">
              <div><dt>School Code</dt><dd>{school.schoolCode}</dd></div>
              <div><dt>UDISE No.</dt><dd>{school.udise.map((u) => <span key={u}>{u}</span>)}</dd></div>
              <div><dt>Contact</dt><dd>{school.phones.map((p) => <a key={p} href={telHref(p)}>{p}</a>)}</dd></div>
            </dl>
          </div>
          <div className="split-media">
            <Image className="main" src="/images/campus-panorama.jpg" alt="School campus" width={1600} height={1200} sizes="(max-width: 860px) 100vw, 50vw" />
          </div>
        </div>
      </section>

      <section className="section alt">
        <div className="wrap">
          <div className="msg-grid">
            <div className="msg-card">
              <h3>🎯 Our Vision</h3>
              <p>To be a centre of excellence where every child discovers their potential and grows into a knowledgeable, disciplined and compassionate individual ready to succeed in a changing world.</p>
            </div>
            <div className="msg-card">
              <h3>🚀 Our Mission</h3>
              <p>To provide quality education in a safe, caring environment; to encourage curiosity, creativity and hard work; and to instil strong moral values, respect for our culture and pride in our nation.</p>
            </div>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="wrap">
          <div className="section-head">
            <span className="eyebrow">Our Emblem</span>
            <h2>What Our Logo Stands For</h2>
            <div className="rule" />
          </div>
          <div className="split">
            <div style={{ display: "grid", placeItems: "center" }}>
              <Image src="/images/logo.png" alt="School emblem" width={600} height={600} style={{ width: "min(360px, 80%)", height: "auto" }} />
            </div>
            <ul className="checks" style={{ gridTemplateColumns: "1fr", gap: 18 }}>
              <li><span><strong>Rising sun</strong> — a new dawn of knowledge and hope for every student.</span></li>
              <li><span><strong>Open book</strong> — learning, scholarship and the love of reading.</span></li>
              <li><span><strong>Veena</strong> — the arts, music and the blessings of Maa Saraswati, goddess of learning.</span></li>
              <li><span><strong>Lamp on a lotus</strong> — the light of wisdom and the purity of good values.</span></li>
              <li><span><strong>Laurel wreath</strong> — achievement and success earned through effort.</span></li>
            </ul>
          </div>
        </div>
      </section>

      <section className="cta-band">
        <Image className="bg" src="/images/assembly-1.jpg" alt="" fill sizes="100vw" />
        <div className="wrap">
          <h2>Hear From Our Leadership</h2>
          <div className="actions">
            <Link href="/director-message" className="btn btn-gold">Director&apos;s Message</Link>
            <Link href="/principal-message" className="btn btn-outline">Principal&apos;s Message</Link>
            <Link href="/vice-principal-message" className="btn btn-outline">Vice Principal&apos;s Message</Link>
          </div>
        </div>
      </section>
    </>
  );
}
