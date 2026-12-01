// Read-only probe: open-licence holdings in Asian cultural portals. Writes nothing.
import { UA } from "../lib.mjs";
const log = (...a) => console.log("ASIA\t" + a.join("\t"));
async function get(u) { const r = await fetch(u, { headers: { "User-Agent": UA, Accept: "application/json" } }); const t = await r.text(); return { status: r.status, t }; }
export async function crawl() {
  for (const q of ["平和", "愛", "peace", "love", "평화", "사랑", "和平"]) {
    const base = `https://jpsearch.go.jp/api/item/search/jps-cross?keyword=${encodeURIComponent(q)}`;
    const a = await get(`${base}&size=2`);
    log("jps", q, a.status, a.t.slice(0, 1800).replace(/\s+/g, " "));
    for (const p of ["f-rights=open", "f-contents=thumbnail", "f-rights=ccby,cc0,pdm", "f-type=image"]) {
      const b = await get(`${base}&size=1&${p}`);
      let hit = "?"; try { hit = JSON.parse(b.t).hit; } catch {}
      log("jps-filter", q, p, b.status, hit);
    }
  }
  // Cleveland Museum of Art, CC0, by department (Asian collections included).
  for (const q of ["peace", "love"]) for (const d of ["Chinese Art", "Japanese Art", "Korean Art", "Indian and Southeast Asian Art", "Islamic Art"]) {
    const r = await get(`https://openaccess-api.clevelandart.org/api/artworks/?q=${q}&cc0=1&has_image=1&limit=1&department=${encodeURIComponent(d)}`);
    let n = "?"; try { n = JSON.parse(r.t).info.total; } catch {}
    log("cma", q, d, n);
  }
  for (const q of ["peace", "love"]) {
    const r = await get(`https://api.si.edu/openaccess/api/v1.0/search?q=${q}+AND+unit_code:FSG&rows=0&api_key=DEMO_KEY`);
    let n = "?"; try { n = JSON.parse(r.t).response.rowCount; } catch {}
    log("smithsonian-asian-art(FSG)", q, n);
  }
  // Commons: files by depicted subject are worldwide; count by text in a few Asian languages.
  for (const q of ["平和", "和平", "평화", "शांति", "سلام", "愛", "사랑"]) {
    const r = await get(`https://commons.wikimedia.org/w/api.php?action=query&list=search&srsearch=${encodeURIComponent(q)}&srnamespace=6&srlimit=1&srinfo=totalhits&format=json`);
    let n = "?"; try { n = JSON.parse(r.t).query.searchinfo.totalhits; } catch {}
    log("commons-files", q, n);
  }
}
