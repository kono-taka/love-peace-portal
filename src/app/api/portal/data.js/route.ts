import { connection } from "next/server";
import { gunzipSync } from "node:zlib";
import { buildPortalData, getPortalData } from "@/lib/portal-data";
import { COUNTED } from "@/lib/counted";

// Not prerendered at build time: reading the whole database there made deployments
// fail when it ran long.
//
// Reading the whole database takes 2–10 s, and after every deploy the CDN copy is gone,
// so the first visitor waited that long. The workflows (crawl after new data, warm after
// a deploy) therefore build the data once with ?fresh=1 and store it as a public Storage
// file (scripts/snapshot-data.sh); a normal request just hands that file back.
// Without the file (or when it cannot be read) the data is built from the database as before.
export const maxDuration = 300;

const SNAPSHOT = "storage/v1/object/public/news/portal/data.js.gz";

async function fromDatabase(fresh: boolean) {
  const d = fresh ? await buildPortalData() : await getPortalData();
  return (
    `const RAW=${JSON.stringify(d.raw)};\n` +
    `const IMGS=${JSON.stringify(d.imgs)};\n` +
    `const DATES=${JSON.stringify(d.dates)};\n` +
    `const NEWS=${JSON.stringify(d.news)};\n` +
    `const RELS=${JSON.stringify(d.rels)};\n` +
    `const METRICS=${JSON.stringify(d.metrics)};\n` +
    `const DBSTATS=${JSON.stringify(d.stats)};\n`
  );
}

async function fromSnapshot() {
  const base = process.env.NEXT_PUBLIC_SUPABASE_URL;
  if (!base) return null;
  try {
    const res = await fetch(`${base}/${SNAPSHOT}`, { cache: "no-store", signal: AbortSignal.timeout(8000) });
    if (!res.ok) return null;
    const buf = Buffer.from(await res.arrayBuffer());
    // Storage may hand the file back already decompressed; gzip data starts with 1f 8b.
    const text = buf[0] === 0x1f && buf[1] === 0x8b ? gunzipSync(buf).toString("utf8") : buf.toString("utf8");
    return text.startsWith("const RAW=") ? text : null;
  } catch {
    return null;
  }
}

// Served as a classic script so the prototype template can load it with
// <script src="/api/portal/data.js"> in place of its inlined data files.
export async function GET(req: Request) {
  await connection();
  // ?fresh=1 builds from the database without any cache; only the workflows may ask for it.
  const secret = process.env.REVALIDATE_SECRET;
  const fresh = new URL(req.url).searchParams.has("fresh");
  if (fresh && (!secret || req.headers.get("authorization") !== `Bearer ${secret}`)) {
    return new Response("unauthorized", { status: 401 });
  }
  const base = (!fresh && (await fromSnapshot())) || (await fromDatabase(fresh));
  // COUNTED comes from files in the repository, so it is added on every normal request and never
  // kept in the Storage snapshot (scripts/snapshot-data.sh saves the ?fresh=1 response as is).
  // A snapshot that somehow holds it already is stripped first: declaring it twice breaks the script.
  const body = fresh ? base : base.replace(/^const COUNTED=.*\n?/m, "") + `const COUNTED=${JSON.stringify(COUNTED)};\n`;
  return new Response(body, {
    headers: {
      "content-type": "text/javascript; charset=utf-8",
      "cache-control": fresh ? "no-store" : "public, s-maxage=3600, stale-while-revalidate=86400",
    },
  });
}
