import { neon } from "@neondatabase/serverless";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

async function readBody(req) {
  if (req.body && typeof req.body === "object") return req.body;
  if (typeof req.body === "string") {
    try { return JSON.parse(req.body); } catch { return {}; }
  }
  const chunks = [];
  for await (const chunk of req) chunks.push(chunk);
  const raw = Buffer.concat(chunks).toString("utf8");
  if (!raw) return {};
  try { return JSON.parse(raw); } catch { return {}; }
}

export default async function handler(req, res) {
  if (req.method === "OPTIONS") {
    res.status(204).end();
    return;
  }
  if (req.method !== "POST") {
    res.status(405).json({ ok: false, error: "Method not allowed" });
    return;
  }
  if (!process.env.DATABASE_URL) {
    res.status(500).json({ ok: false, error: "Server is not configured" });
    return;
  }

  const body = await readBody(req);
  const email = typeof body.email === "string" ? body.email.trim().toLowerCase() : "";
  if (!email || email.length > 254 || !EMAIL_RE.test(email)) {
    res.status(400).json({ ok: false, error: "Enter a valid email address." });
    return;
  }

  const rawSource = typeof body.source === "string" ? body.source.trim().toLowerCase() : "home";
  const source = rawSource.replace(/[^a-z0-9/_-]/g, "").slice(0, 40) || "home";

  try {
    const sql = neon(process.env.DATABASE_URL);
    const rows = await sql`
      INSERT INTO subscribers (email, source)
      VALUES (${email}, ${source})
      ON CONFLICT (email) DO NOTHING
      RETURNING id
    `;
    res.status(200).json({ ok: true, alreadySubscribed: rows.length === 0 });
  } catch (err) {
    console.error("subscribe error:", err && err.code ? err.code : "unknown");
    res.status(500).json({ ok: false, error: "Could not save your email right now. Try again shortly." });
  }
}
