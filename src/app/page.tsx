import Image from "next/image";
import Link from "next/link";
import { connection } from "next/server";
import { Suspense } from "react";
import HeroSlider from "@/components/HeroSlider";
import Gallery from "@/components/Gallery";
import { Avatar, DateChip, NoticeTags } from "@/components/Bits";
import { fileUrl, listNotices, listUploadedPhotos, tryLoad } from "@/lib/data";
import { director, facilities, galleryPhotos, principal, school, vicePrincipal } from "@/lib/site";

const builtInPreview = [
  "/images/campus-panorama.jpg", "/images/teachers-day-3.jpg", "/images/swimming-pool.jpg", "/images/award-ceremony.jpg",
  "/images/primary-classroom.jpg", "/images/playground-aerial-2.jpg", "/images/event-mere-sapno-ka-bharat.jpg",
].map((src) => galleryPhotos.find((g) => g.src === src)!);

async function LatestNotices() {
  await connection();
  const latest = await tryLoad("latest notices", () => listNotices({ limit: 8 }));
  if (!latest) return <div className="empty">Notices could not be loaded right now. Please refresh the page in a moment.</div>;
  // Scroll the notice box only when there are enough notices to overflow it.
  const scroll = latest.length >= 5;
  if (latest.length === 0) return <div className="empty">No notices at the moment. Please check back soon.</div>;
  return (
    <div className={`notice-scroll ${scroll ? "" : "static"}`}>
      <div className="notice-scroll-inner">
        {(scroll ? [...latest, ...latest] : latest).map((n, k) => (
          <Link key={`${n.id}-${k}`} href={`/notices#${n.id}`} className="notice-row" aria-hidden={k >= latest.length} tabIndex={k >= latest.length ? -1 : undefined}>
            <DateChip date={n.date} />
            <div>
              <h4>{n.title}</h4>
              <div className="notice-meta"><NoticeTags n={n} /></div>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}

async function GalleryPreview() {
  await connection();
  const uploaded = (await tryLoad("gallery preview", () => listUploadedPhotos({ limit: 2 }))) ?? [];
  const photos = [
    ...uploaded.map((p) => ({ src: fileUrl(p.key), caption: p.caption || "School moment", category: p.category })),
    ...builtInPreview,
  ].slice(0, 7);
  return <Gallery photos={photos} preview />;
}

export default function Home() {
  return (
    <>
      <HeroSlider />

      <div className="wrap quick">
        <div className="quick-grid">
          <Link href="/admission" className="quick-item">
            <div className="quick-icon">🎓</div>
            <div><strong>Admissions</strong><span>Enquire for {school.admissionSession}</span></div>
          </Link>
          <Link href="/notices" className="quick-item">
            <div className="quick-icon">📢</div>
            <div><strong>Notice Board</strong><span>Circulars &amp; updates</span></div>
          </Link>
          <Link href="/gallery" className="quick-item">
            <div className="quick-icon">📷</div>
            <div><strong>Photo Gallery</strong><span>Life at our school</span></div>
          </Link>
          <Link href="/contact" className="quick-item">
            <div className="quick-icon">📍</div>
            <div><strong>Visit Us</strong><span>{school.place}</span></div>
          </Link>
        </div>
      </div>

      {/* Welcome */}
      <section className="section">
        <div className="wrap split">
          <div className="split-media">
            <Image className="main" src="/images/campus-front.jpg" alt="S.L. International School building" width={1600} height={1200} sizes="(max-width: 860px) 100vw, 55vw" />
            <Image className="inset" src="/images/assembly-2.jpg" alt="Students in morning assembly" width={800} height={600} sizes="25vw" />
            <Image className="badge-logo" src="/images/logo.png" alt="" width={200} height={200} />
          </div>
          <div>
            <span className="eyebrow">Welcome to</span>
            <h2 className="h2">{school.name}</h2>
            <div className="rule left" />
            <p>
              Located in {school.place}, S.L. International School offers a modern, caring and disciplined learning environment. Our
              spacious campus, dedicated teachers and well-planned curriculum help every child build strong foundations — in knowledge,
              in values and in confidence.
            </p>
            <div className="motto">
              {school.motto.map((m) => <span key={m}>{m}</span>)}
            </div>
            <ul className="checks">
              <li>Experienced, caring teachers</li>
              <li>Spacious, airy classrooms</li>
              <li>Swimming pool &amp; large playground</li>
              <li>Safe school transport</li>
              <li>Cultural &amp; co-curricular activities</li>
              <li>Green, clean campus</li>
            </ul>
            <Link href="/about" className="btn btn-navy">Read More About Us →</Link>
          </div>
        </div>
      </section>

      {/* Messages */}
      <section className="section alt">
        <div className="wrap">
          <div className="section-head">
            <span className="eyebrow">From Our Leadership</span>
            <h2>Messages</h2>
            <div className="rule" />
          </div>
          <div className="msg-grid three">
            {[
              { p: director, href: "/director-message", label: "Director's Message" },
              { p: principal, href: "/principal-message", label: "Principal's Message" },
              { p: vicePrincipal, href: "/vice-principal-message", label: "Vice Principal's Message" },
            ].map(({ p, href, label }) => (
              <article className="msg-card" key={href}>
                <div className="msg-head">
                  <Avatar name={p.name} photo={p.photo} />
                  <div>
                    <div className="msg-role">{label}</div>
                    <h3>{p.name}</h3>
                  </div>
                </div>
                <p>“{p.short}”</p>
                <Link href={href} className="btn btn-ghost btn-sm">Read Full Message →</Link>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* Notice board + admission */}
      <section className="section">
        <div className="wrap">
          <div className="section-head">
            <span className="eyebrow">Stay Updated</span>
            <h2>Notice Board &amp; Admissions</h2>
            <div className="rule" />
          </div>
          <div className="nb-grid">
            <div className="panel">
              <div className="panel-head">
                <h3>📢 Latest Notices</h3>
                <Link href="/notices">View All →</Link>
              </div>
              <Suspense fallback={<div className="empty">Loading notices…</div>}>
                <LatestNotices />
              </Suspense>
            </div>
            <div className="admit-card">
              <span className="session">Session {school.admissionSession}</span>
              <h3>Admissions Open</h3>
              <p>Give your child the right start. Fill in the enquiry form and our team will get in touch with you.</p>
              <ul>
                <li>Nursery to Class 12</li>
                <li>Campus visit &amp; interaction</li>
                <li>Transport facility available</li>
              </ul>
              <Link href="/admission#enquiry" className="btn btn-gold">Fill Enquiry Form →</Link>
            </div>
          </div>
        </div>
      </section>

      {/* Facilities */}
      <section className="section alt">
        <div className="wrap">
          <div className="section-head">
            <span className="eyebrow">Why Choose Us</span>
            <h2>Our Facilities</h2>
            <div className="rule" />
            <p>Everything a child needs to learn, play and grow — on one safe, green campus.</p>
          </div>
          <div className="fac-grid">
            {facilities.slice(0, 8).map((f) => (
              <div className="fac-card" key={f.title}>
                <div className="fac-img">
                  <div className="fac-clip">
                    <Image src={f.image} alt={f.title} fill sizes="(max-width: 600px) 100vw, (max-width: 1080px) 50vw, 25vw" />
                  </div>
                  <div className="fac-icon" aria-hidden="true">{f.icon}</div>
                </div>
                <div className="fac-body">
                  <h3>{f.title}</h3>
                  <p>{f.text}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Gallery preview */}
      <section className="section">
        <div className="wrap">
          <div className="section-head">
            <span className="eyebrow">Moments</span>
            <h2>Photo Gallery</h2>
            <div className="rule" />
          </div>
          <Suspense fallback={<Gallery photos={builtInPreview} preview />}>
            <GalleryPreview />
          </Suspense>
          <div style={{ textAlign: "center", marginTop: 34 }}>
            <Link href="/gallery" className="btn btn-navy">View Full Gallery →</Link>
          </div>
        </div>
      </section>

      <section className="cta-band">
        <Image className="bg" src="/images/campus-panorama.jpg" alt="" fill sizes="100vw" />
        <div className="wrap">
          <h2>Admissions Open for {school.admissionSession}</h2>
          <p>Visit our campus, meet our teachers and see what makes S.L. International School the right place for your child.</p>
          <div className="actions">
            <Link href="/admission#enquiry" className="btn btn-gold">Admission Enquiry</Link>
            <Link href="/contact" className="btn btn-outline">Contact Us</Link>
          </div>
        </div>
      </section>
    </>
  );
}
