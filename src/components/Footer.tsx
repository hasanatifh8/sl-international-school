import Image from "next/image";
import Link from "next/link";
import { school, telHref } from "@/lib/site";
import Year from "./Year";

export default function Footer() {
  return (
    <footer className="footer">
      <div className="wrap footer-grid">
        <div>
          <div className="footer-brand">
            <Image src="/images/logo.png" alt="" width={140} height={140} />
            <div>
              <strong>{school.name}</strong>
              <span>{school.place}</span>
            </div>
          </div>
          <p>
            A school committed to {school.motto.map((m) => m.toLowerCase()).join(", ").replace(/, ([^,]*)$/, " and $1")} — nurturing every
            child with care, values and quality education.
          </p>
          <ul className="footer-codes">
            <li><span>School Code</span> {school.schoolCode}</li>
            <li><span>UDISE No.</span> {school.udise.join(", ")}</li>
          </ul>
        </div>
        <div>
          <h4>Quick Links</h4>
          <ul>
            <li><Link href="/about">About Us</Link></li>
            <li><Link href="/director-message">Director&apos;s Message</Link></li>
            <li><Link href="/principal-message">Principal&apos;s Message</Link></li>
            <li><Link href="/vice-principal-message">Vice Principal&apos;s Message</Link></li>
            <li><Link href="/facilities">Facilities</Link></li>
          </ul>
        </div>
        <div>
          <h4>Students &amp; Parents</h4>
          <ul>
            <li><Link href="/admission">Admission Enquiry</Link></li>
            <li><Link href="/notices">Notice Board</Link></li>
            <li><Link href="/gallery">Photo Gallery</Link></li>
            <li><Link href="/contact">Contact Us</Link></li>
          </ul>
        </div>
        <div>
          <h4>Get in Touch</h4>
          <ul>
            <li>📍 {school.address}</li>
            {school.phones.map((p) => <li key={p}>📞 <a href={telHref(p)}>{p}</a></li>)}
            {school.email && <li>✉️ <a href={`mailto:${school.email}`}>{school.email}</a></li>}
            <li>🕗 {school.timings}</li>
          </ul>
        </div>
      </div>
      <div className="footer-bottom">
        <div className="wrap">
          <span>
            © <Year /> {school.name}. All rights reserved.
            <span className="footer-sep">·</span>
            <Link href="/admin" prefetch={false}>🔒 Staff Login</Link>
          </span>
          <span>Developed by <a href={school.developer.url} target="_blank" rel="noopener">{school.developer.name}</a></span>
        </div>
      </div>
    </footer>
  );
}
