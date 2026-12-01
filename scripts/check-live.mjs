// Prints what the live page receives, for checks from CI (the dev container cannot reach the site).
const base = process.env.SITE_URL ?? "https://lovepeace.hinoharahiro.com";
for (const q of ["", `?t=${Date.now()}`]) {
  const res = await fetch(`${base}/api/portal/data.js${q}`);
  const js = await res.text();
  if (!/RAW\s*=/.test(js)) { console.log(`data.js${q}: status=${res.status} len=${js.length} head=${JSON.stringify(js.slice(0, 300))}`); continue; }
  const d = new Function(`${js};return {RAW,IMGS,DATES,RELS:typeof RELS!=="undefined"?RELS:null,METRICS:typeof METRICS!=="undefined"?METRICS:null,NEWS:typeof NEWS!=="undefined"?NEWS:null,DBSTATS}`)();
  const bySrc = new Map();
  for (const r of d.IMGS) bySrc.set(r[1], (bySrc.get(r[1]) ?? 0) + 1);
  const top = [...bySrc].sort((a, b) => b[1] - a[1]).slice(0, 3);
  console.log(`data.js${q ? " (uncached)" : ""}: status=${res.status} age=${res.headers.get("age")} cache=${res.headers.get("x-vercel-cache")} COUNTEDx${(js.match(/const COUNTED/g) || []).length} songsTotal=${(js.match(/"songs":\{"total":(\d+)/) || [])[1]}`);
  console.log(`  rows=${d.RAW.length} imgs=${d.IMGS.length} distinctImageFiles=${bySrc.size} mostRepeated=${JSON.stringify(top.map(([s, n]) => [s.split("/").pop().slice(0, 60), n]))}`);
  const ys = Object.values(d.DBSTATS.byYearCat ?? {}).flatMap((c) => Object.keys(c)).filter((y) => y !== "?").map(Number);
  const unknown = Object.values(d.DBSTATS.byYearCat ?? {}).reduce((n, c) => n + (c["?"] ?? 0), 0);
  console.log(`  years ${Math.min(...ys)}..${Math.max(...ys)} unknownYear=${unknown} news=${d.NEWS ? d.NEWS.length : "none"}`);
  const now = new Date().getUTCFullYear();
  const future = {};
  for (const [c, ys] of Object.entries(d.DBSTATS.byYearCat ?? {})) for (const [y, n] of Object.entries(ys)) if (y !== "?" && +y > now) future[`${c}:${y}`] = n;
  const catSum = Object.values(d.DBSTATS.byCat ?? {}).reduce((a, b) => a + b, 0);
  const noCat = Object.values(d.DBSTATS.byYearCat?._ ?? {}).reduce((a, b) => a + b, 0);
  console.log(`  byCatSum=${catSum} noCategory=${noCat} sum=${catSum + noCat} total=${d.DBSTATS.total}`);
  console.log(`  METRICS.day=${d.METRICS?.day} pageviews=${JSON.stringify(d.METRICS?.v?.["wikipedia:pageviews_all_languages"])} editions=${JSON.stringify(d.METRICS?.v?.["wikipedia:language_editions"])}`);
  console.log(`  futureYears=${JSON.stringify(future)}`);
  console.log(`  rels=${d.RELS ? d.RELS.length : "none"} stats=${JSON.stringify({ ...d.DBSTATS, byCat: undefined, byYearCat: undefined })}`);
  console.log(`  licences=${JSON.stringify(Object.fromEntries([...new Set(d.IMGS.map((r) => r[2]))].map((l) => [l, d.IMGS.filter((r) => r[2] === l).length]).slice(0, 8)))}`);
}
for (const [y, k] of [["1971", 0], ["1971", 5], ["?", 0], ["-479", 0]]) {
  const r = await fetch(`${base}/api/portal/at?y=${encodeURIComponent(y)}&k=${k}`);
  const j = await r.json().catch(() => null);
  console.log(`at y=${y} k=${k} → ${r.status} ${j?.error ? JSON.stringify(j) : ""} year=${j?.row?.[1]} title=${(j?.row?.[9] ?? "").slice(0, 50)} img=${j?.img ? "yes" : "no"}`);
}
{
  const geo = await (await fetch(`${base}/api/portal/geo`)).json();
  console.log(`geo: ${geo.length} sample=${JSON.stringify(geo.slice(0, 3))}`);
  const names = await (await fetch(`${base}/api/portal/names`)).json();
  const nl = {}; for (const [, l] of names.names) nl[l] = (nl[l] ?? 0) + 1;
  console.log(`names: total=${names.total} pages=${names.pages} langs=${JSON.stringify(nl)} sample=${JSON.stringify(names.names.slice(0, 8))}`);
  const qr = await fetch(`${base}/api/portal/quotes?lang=ja`); const qt = await qr.text(); let qs = []; try { qs = JSON.parse(qt); } catch { console.log(`quotes: BAD status=${qr.status} len=${qt.length} cache=${qr.headers.get("x-vercel-cache")} head=${JSON.stringify(qt.slice(0, 200))}`); }
  const ql = {}; for (const x of qs) ql[x.olang] = (ql[x.olang] ?? 0) + 1;
  console.log(`quotes: ${qs.length} olang=${JSON.stringify(ql)} withTr=${qs.filter((x) => x.tr).length} sample=${JSON.stringify(qs.slice(0, 2))}`);
}
for (const p of ["/", "/live", "/ja"]) {
  const res = await fetch(base + p, { redirect: "manual" });
  console.log(`${p} → ${res.status} ${res.headers.get("location") ?? ""}`);
}
{
  const r = await fetch(`${base}/api/portal/headlines`);
  const t = await r.text();
  let j = null; try { j = JSON.parse(t); } catch {}
  const items = Array.isArray(j) ? j : j?.items ?? j?.rows ?? null;
  console.log(`headlines → ${r.status} keys=${j && !Array.isArray(j) ? Object.keys(j).join(",") : "array"} n=${items?.length ?? "?"} head=${JSON.stringify(t.slice(0, 200))}`);
}
for (const p of ["/api/portal/titles?cat=treaty&lang=ja", "/api/portal/days", "/api/portal/days?md=12-01&lang=ja"]) {
  const t0 = Date.now(); const r = await fetch(base + p); const t = await r.text();
  console.log(`${p} → ${r.status} ${Date.now() - t0}ms len=${t.length} head=${JSON.stringify(t.slice(0, 160))}`);
}
{
  const t0 = Date.now();
  const rs = await Promise.all([1, 7, 33, 120, 400].map((pg) => fetch(`${base}/api/portal/list?page=${pg}&sort=year&lang=ja`).then((r) => r.status).catch((e) => "ERR " + e.message)));
  console.log(`list x5 parallel → ${rs.join(",")} ${Date.now() - t0}ms`);
}
