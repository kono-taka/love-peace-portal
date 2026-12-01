// Read-only probe: how to filter Japan Search by licence. Writes nothing.
import { UA } from "../lib.mjs";
const log = (...a) => console.log("ASIA\t" + a.join("\t"));
async function get(u) { const r = await fetch(u, { headers: { "User-Agent": UA, Accept: "application/json" } }); const t = await r.text(); return { status: r.status, t }; }
export async function crawl() {
  const base = `https://jpsearch.go.jp/api/item/search/jps-cross?keyword=${encodeURIComponent("平和")}`;
  for (const p of ["f-rights=com", "r-rights=com", "rights=com", "f-rights=pdm", "f-rights[]=pdm", "f-rights=pdm&f-rights=ccby", "f-rights=pdm,ccby", "f-rights=pdm|ccby", "f-contents=image", "f-contents=thumb", "f-type=paint"]) {
    const b = await get(`${base}&size=1&${p}`);
    let hit = "?"; try { hit = JSON.parse(b.t).hit; } catch {}
    log("filter", p, b.status, hit);
  }
  const a = await get(`${base}&size=3&f-contents=thumb`);
  try { for (const it of JSON.parse(a.t).list) log("item", JSON.stringify(it).slice(0, 2500)); } catch (e) { log("item-err", a.t.slice(0, 500)); }
}
