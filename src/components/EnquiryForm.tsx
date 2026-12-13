"use client";

import { useState } from "react";
import { classes, school } from "@/lib/site";

type FieldErrors = Record<string, string>;

/** Shows the server's message for one field under its input. */
function FieldError({ name, errors }: { name: string; errors: FieldErrors }) {
  return errors[name] ? <div className="field-error" id={`${name}-error`}>{errors[name]}</div> : null;
}

export default function EnquiryForm() {
  const [status, setStatus] = useState<"idle" | "sending" | "done">("idle");
  const [error, setError] = useState("");
  const [fields, setFields] = useState<FieldErrors>({});

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");
    setFields({});
    setStatus("sending");
    const data = Object.fromEntries(new FormData(e.currentTarget));
    try {
      const res = await fetch("/api/enquiry", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) {
        if (json.fields) setFields(json.fields);
        throw new Error(json.fields ? "Please correct the highlighted fields." : json.error || "Something went wrong. Please try again.");
      }
      setStatus("done");
    } catch (err) {
      // A network failure (offline, timeout) arrives here as a TypeError.
      setError(err instanceof TypeError ? "Could not reach the school website. Please check your internet connection and try again." : (err as Error).message);
      setStatus("idle");
    }
  }

  const invalid = (name: string) =>
    fields[name] ? { "aria-invalid": true, "aria-describedby": `${name}-error` } : {};

  if (status === "done") {
    return (
      <div className="form-card success-box">
        <div className="big">🎉</div>
        <h3>Thank you! Your enquiry has been received.</h3>
        <p>Our admission team will contact you shortly{school.phones.length ? ` from ${school.phones.join(" / ")}` : ""}. You are also welcome to visit the school office during working hours ({school.timings}).</p>
        <button className="btn btn-navy" onClick={() => setStatus("idle")}>Submit another enquiry</button>
      </div>
    );
  }

  return (
    <form className="form-card" onSubmit={onSubmit}>
      <h3 style={{ marginBottom: 4 }}>Admission Enquiry Form</h3>
      <p style={{ color: "var(--muted)", marginBottom: 22 }}>Session {school.admissionSession} · Fields marked <span style={{ color: "var(--red)" }}>*</span> are required</p>
      {error && <div className="alert error" role="alert">{error}</div>}
      <div className="form-grid">
        <div className="field">
          <label htmlFor="studentName">Student&apos;s Name <span className="req">*</span></label>
          <input id="studentName" name="studentName" required minLength={2} maxLength={80} autoComplete="off" {...invalid("studentName")} />
          <FieldError name="studentName" errors={fields} />
        </div>
        <div className="field">
          <label htmlFor="classApplying">Class Applying For <span className="req">*</span></label>
          <select id="classApplying" name="classApplying" required defaultValue="" {...invalid("classApplying")}>
            <option value="" disabled>Select class</option>
            {classes.map((c) => <option key={c}>{c}</option>)}
          </select>
          <FieldError name="classApplying" errors={fields} />
        </div>
        <div className="field">
          <label htmlFor="dob">Date of Birth</label>
          <input id="dob" name="dob" type="date" {...invalid("dob")} />
          <FieldError name="dob" errors={fields} />
        </div>
        <div className="field">
          <label htmlFor="previousSchool">Previous School (if any)</label>
          <input id="previousSchool" name="previousSchool" maxLength={120} {...invalid("previousSchool")} />
          <FieldError name="previousSchool" errors={fields} />
        </div>
        <div className="field">
          <label htmlFor="parentName">Parent / Guardian Name <span className="req">*</span></label>
          <input id="parentName" name="parentName" required minLength={2} maxLength={80} autoComplete="name" {...invalid("parentName")} />
          <FieldError name="parentName" errors={fields} />
        </div>
        <div className="field">
          <label htmlFor="phone">Mobile Number <span className="req">*</span></label>
          <input id="phone" name="phone" type="tel" required inputMode="numeric" pattern="(\+91|0)?[\s-]?[6-9]\d{4}[\s-]?\d{5}" placeholder="10-digit mobile number" autoComplete="tel" title="10-digit Indian mobile number" {...invalid("phone")} />
          <FieldError name="phone" errors={fields} />
        </div>
        <div className="field full">
          <label htmlFor="email">Email</label>
          <input id="email" name="email" type="email" maxLength={120} autoComplete="email" {...invalid("email")} />
          <FieldError name="email" errors={fields} />
        </div>
        <div className="field full">
          <label htmlFor="address">Address</label>
          <input id="address" name="address" maxLength={300} autoComplete="street-address" placeholder="Village / town, district" {...invalid("address")} />
          <FieldError name="address" errors={fields} />
        </div>
        <div className="field full">
          <label htmlFor="message">Message / Questions</label>
          <textarea id="message" name="message" maxLength={1000} placeholder="Anything you would like to ask — fees, transport, timings…" {...invalid("message")} />
          <FieldError name="message" errors={fields} />
        </div>
        <div className="hp" aria-hidden="true">
          <label htmlFor="website">Website</label>
          <input id="website" name="website" tabIndex={-1} autoComplete="off" />
        </div>
        <div className="full">
          <button className="btn btn-red" type="submit" disabled={status === "sending"} style={{ width: "100%" }}>
            {status === "sending" ? "Submitting…" : "Submit Enquiry"}
          </button>
        </div>
      </div>
    </form>
  );
}
