import Link from "next/link";
import { Banner } from "@/components/Bits";
import { school, telHref } from "@/lib/site";

export const metadata = { title: "Contact Us" };

export default function Contact() {
  return (
    <>
      <Banner title="Contact Us" image="/images/reception.jpg" />
      <section className="section">
        <div className="wrap contact-grid">
          <div className="form-card">
            <span className="eyebrow">Get in Touch</span>
            <h2 className="h2">We&apos;d love to hear from you</h2>
            <div className="contact-item">
              <div className="ic">📍</div>
              <div><h4>Address</h4><p>{school.address}</p></div>
            </div>
            {school.phones.length > 0 && (
              <div className="contact-item">
                <div className="ic">📞</div>
                <div>
                  <h4>Phone</h4>
                  {school.phones.map((p) => <p key={p}><a href={telHref(p)}>{p}</a></p>)}
                </div>
              </div>
            )}
            {school.whatsapp && (
              <div className="contact-item">
                <div className="ic">💬</div>
                <div><h4>WhatsApp</h4><p><a href={`https://wa.me/${school.whatsapp}`} target="_blank" rel="noopener">+{school.whatsapp.slice(0, 2)} {school.whatsapp.slice(2, 7)} {school.whatsapp.slice(7)}</a></p></div>
              </div>
            )}
            {school.email && (
              <div className="contact-item">
                <div className="ic">✉️</div>
                <div><h4>Email</h4><p><a href={`mailto:${school.email}`}>{school.email}</a></p></div>
              </div>
            )}
            <div className="contact-item">
              <div className="ic">🏫</div>
              <div>
                <h4>School Code &amp; UDISE</h4>
                <p>School Code: {school.schoolCode}</p>
                <p>UDISE No.: {school.udise.join(", ")}</p>
              </div>
            </div>
            <div className="contact-item">
              <div className="ic">🕗</div>
              <div><h4>Office Hours</h4><p>{school.timings}</p></div>
            </div>
            <Link href="/admission#enquiry" className="btn btn-red" style={{ marginTop: 16 }}>Admission Enquiry →</Link>
          </div>
          <iframe
            className="map"
            title="School location map"
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
            src={`https://maps.google.com/maps?q=${encodeURIComponent(school.mapQuery)}&z=14&output=embed`}
          />
        </div>
      </section>
    </>
  );
}
