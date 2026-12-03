// Fails when a page or script would not run: every inline <script> of an .html file and every
// .js file must parse, and an .html file must end with its closing </script> or </html>.
// Used by sync-design.sh before a design copy is committed (2026-12-03: a truncated page went live).
import { readFileSync } from "node:fs";
import vm from "node:vm";
let bad = 0;
const check = (code, where) => { try { new vm.Script(code, { filename: where }); } catch (e) { bad++; console.error(`${where}: ${e.message}`); } };
for (const f of process.argv.slice(2)) {
  const s = readFileSync(f, "utf8");
  if (f.endsWith(".js")) { check(s, f); continue; }
  if (!/<\/(script|html)>\s*$/.test(s)) { bad++; console.error(`${f}: does not end with </script> or </html> (cut off?)`); }
  let i = 0;
  for (const m of s.matchAll(/<script(?![^>]*\bsrc=)([^>]*)>([\s\S]*?)<\/script>/g)) {
    i++;
    if (/type=["']?(application\/(ld\+)?json|module)/.test(m[1])) continue;
    check(m[2], `${f} script ${i}`);
  }
}
if (bad) { console.error(`check-pages-syntax: ${bad} problem(s)`); process.exit(1); }
console.log("check-pages-syntax: ok");
