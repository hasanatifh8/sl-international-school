import { saveEnquiries, type Enquiry } from "@/lib/data";
import { classes } from "@/lib/site";
import { newId } from "@/lib/store";

// Very small in-memory rate limit: at most 5 enquiries per IP per 10 minutes (per server instance).
const hits = new Map<string, number[]>();

const clean = (v: unknown, max = 200) => (typeof v === "string" ? v.trim().slice(0, max) : "");

export async function POST(request: Request) {
  const ip = (request.headers.get("x-forwarded-for") || "local").split(",")[0].trim();
  const now = Date.now();
  const recent = (hits.get(ip) || []).filter((t) => now - t < 10 * 60_000);
  if (recent.length >= 5) {
    return Response.json({ error: "Too many enquiries. Please try again after some time or call the school office." }, { status: 429 });
  }

  let body: Record<string, unknown>;
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "Invalid request." }, { status: 400 });
  }

  // Honeypot field: real visitors never see or fill it.
  if (clean(body.website)) return Response.json({ ok: true });

  const phone = clean(body.phone, 20).replace(/[\s-]/g, "").replace(/^(\+91|0)/, "");
  const email = clean(body.email, 120);
  const enquiry: Enquiry = {
    id: newId(),
    studentName: clean(body.studentName, 80),
    classApplying: clean(body.classApplying, 20),
    dob: clean(body.dob, 10) || undefined,
    parentName: clean(body.parentName, 80),
    phone,
    email: email || undefined,
    address: clean(body.address, 300) || undefined,
    previousSchool: clean(body.previousSchool, 120) || undefined,
    message: clean(body.message, 1000) || undefined,
    status: "New",
    createdAt: new Date().toISOString(),
  };

  const errors: string[] = [];
  if (enquiry.studentName.length < 2) errors.push("Student's name is required.");
  if (!classes.includes(enquiry.classApplying)) errors.push("Please choose the class.");
  if (enquiry.parentName.length < 2) errors.push("Parent's name is required.");
  if (!/^[6-9]\d{9}$/.test(phone)) errors.push("Please enter a valid 10-digit mobile number.");
  if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) errors.push("Please enter a valid email address.");
  if (enquiry.dob && !/^\d{4}-\d{2}-\d{2}$/.test(enquiry.dob)) errors.push("Please enter a valid date of birth.");
  if (errors.length) return Response.json({ error: errors.join(" ") }, { status: 400 });

  recent.push(now);
  hits.set(ip, recent);
  await saveEnquiries((all) => [enquiry, ...all]);
  return Response.json({ ok: true });
}
