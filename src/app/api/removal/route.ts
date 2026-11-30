import { publicClient } from "@/lib/supabase";

// Removal requests from /removal. Stored only; handled by hand (an og:image is withdrawn
// by setting its asset's rights_status to 'rejected').
const ROLES = new Set(["owner", "rights_holder", "depicted", "other"]);
const s = (v: unknown, max: number) => (typeof v === "string" ? v.trim().slice(0, max) : "");

export async function POST(req: Request) {
  let b: Record<string, unknown>;
  try { b = await req.json(); } catch { return Response.json({ ok: false, error: "bad_request" }, { status: 400 }); }
  if (s(b.website, 100)) return Response.json({ ok: true }); // honeypot: bots fill every field
  const page_url = s(b.page_url, 2000), email = s(b.email, 320);
  if (!/^https?:\/\/\S+$/.test(page_url)) return Response.json({ ok: false, error: "url" }, { status: 400 });
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return Response.json({ ok: false, error: "email" }, { status: 400 });
  const role = s(b.role, 20);
  const db = publicClient();
  if (!db) return Response.json({ ok: false, error: "unavailable" }, { status: 503 });
  const { error } = await db.from("removal_requests").insert({
    page_url, email, role: ROLES.has(role) ? role : null,
    name: s(b.name, 200) || null, message: s(b.message, 4000) || null, lang: s(b.lang, 8) || null,
  });
  if (error) return Response.json({ ok: false, error: "unavailable" }, { status: 503 });
  return Response.json({ ok: true });
}
