import Link from "next/link";
import { Banner } from "@/components/Bits";
import { school } from "@/lib/site";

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
            {school.phone && (
              <div className="contact-item">
                <div className="ic">📞</div>
                <div><h4>Phone</h4><p><a href={`tel:${school.phone.replace(/\s/g, "")}`}>{school.phone}</a></p></div>
              </div>
            )}
            {school.email && (
              <div className="contact-item">
                <div className="ic">✉️</div>
                <div><h4>Email</h4><p><a href={`mailto:${school.email}`}>{school.email}</a></p></div>
              </div>
            )}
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
