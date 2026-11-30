import { connection } from "next/server";
import { getPortalData } from "@/lib/portal-data";

// Not prerendered at build time: reading the whole database there made deployments
// fail when it ran long. The data comes from the "use cache" entry (refreshed by the
// crawler's revalidate call) and the CDN copy below.
export const maxDuration = 300;

// Served as a classic script so the prototype template can load it with
// <script src="/api/portal/data.js"> in place of its inlined data files.
export async function GET() {
  await connection();
  const d = await getPortalData();
  const body =
    `const RAW=${JSON.stringify(d.raw)};\n` +
    `const IMGS=${JSON.stringify(d.imgs)};\n` +
    `const DATES=${JSON.stringify(d.dates)};\n` +
    `const NEWS=${JSON.stringify(d.news)};\n` +
    `const RELS=${JSON.stringify(d.rels)};\n` +
    `const METRICS=${JSON.stringify(d.metrics)};\n` +
    `const DBSTATS=${JSON.stringify(d.stats)};\n`;
  return new Response(body, {
    headers: {
      "content-type": "text/javascript; charset=utf-8",
      "cache-control": "public, s-maxage=3600, stale-while-revalidate=86400",
    },
  });
}
