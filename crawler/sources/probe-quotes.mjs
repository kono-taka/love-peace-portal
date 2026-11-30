// Temporary: print the quotes endpoint for design prototypes. Writes nothing.
import { sleep } from "../lib.mjs";
export async function crawl() {
  for (const lang of ["ja", "en"]) {
    for (let i = 0; i < 3; i++) {
      const r = await fetch(`https://lovepeace.hinoharahiro.com/api/portal/quotes?lang=${lang}`);
      if (r.ok) { const j = await r.json(); console.log(`QUOTES_${lang} ${j.length}`); for (let k = 0; k < j.length; k += 200) console.log(`Q${lang}|` + JSON.stringify(j.slice(k, k + 200))); break; }
      console.log(`status ${r.status}`); await sleep(5000);
    }
  }
}
