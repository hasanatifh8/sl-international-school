import Link from "next/link";
import { Avatar, Banner } from "@/components/Bits";
import { school } from "@/lib/site";

type Person = { name: string; title: string; photo: string; message: string[] };

export default function MessagePage({ person, heading, other }: { person: Person; heading: string; other: { href: string; label: string } }) {
  return (
    <>
      <Banner title={heading} image="/images/principal-office.jpg" />
      <section className="section">
        <div className="wrap msg-page">
          <aside className="msg-aside">
            <Avatar name={person.name} photo={person.photo} large />
            <h3>{person.name}</h3>
            <div className="msg-role">{person.title}</div>
            <p style={{ color: "var(--muted)", fontSize: "0.9rem", marginTop: 8 }}>{school.name}</p>
            <Link href={other.href} className="btn btn-ghost btn-sm" style={{ marginTop: 8 }}>{other.label} →</Link>
          </aside>
          <article className="msg-body">
            <span className="eyebrow">{heading}</span>
            <div className="rule left" />
            {person.message.map((p, i) => <p key={i}>{p}</p>)}
            <div className="signature">
              <strong>{person.name}</strong>
              <span>{person.title}, {school.name}</span>
            </div>
          </article>
        </div>
      </section>
    </>
  );
}
