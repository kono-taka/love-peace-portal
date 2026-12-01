// One record as the page draws it outside the sample (/api/portal/list, /api/portal/at):
// { row: RAW-format row (14 fields, see portal-data.ts), img: {src,by,lic,page,ratio} | null }.
export const ENTRY_COLUMNS =
  "id, category, media, year_start, approx, lat, lon, first_seen_at, entry_texts(lang,title,summary), sources(url), assets(file_url,original_url,license,author,width,height)";

type Asset = { file_url: string | null; original_url: string; license: string; author: string | null; width: number | null; height: number | null };
export type EntryRecord = {
  id: string;
  category: string | null;
  media: string;
  year_start: number | null;
  approx: boolean;
  lat: number | null;
  lon: number | null;
  first_seen_at: string;
  entry_texts: { lang: string; title: string; summary: string | null }[];
  sources: { url: string }[];
  assets: Asset[];
};

export function entryRow(r: EntryRecord) {
  const ja = r.entry_texts.find((x) => x.lang === "ja");
  const en = r.entry_texts.find((x) => x.lang === "en") ?? r.entry_texts.find((x) => x.lang !== "ja") ?? ja;
  const src = r.sources[0]?.url ?? null;
  const row = [r.category, r.year_start, r.approx ? 1 : 0, r.lat, r.lon, null, r.media, null, ja?.title ?? null, en?.title ?? null, ja?.summary ?? null, en?.summary ?? "", src, String(r.first_seen_at).slice(0, 10)];
  return { row, img: entryImage(r.assets[0]) };
}

// og:image link previews often state no size; 1200×630 is the format's usual shape.
export const imageRatio = (a: Asset | undefined) =>
  a?.width && a?.height ? +(a.height / a.width).toFixed(3) : a?.license === "og:image" ? 0.525 : null;

function entryImage(a: Asset | undefined) {
  const ratio = imageRatio(a);
  return a?.file_url && ratio
    ? { src: a.license === "og:image" ? a.file_url : commonsThumb(a.file_url, a.width), by: a.author ?? "", lic: a.license, page: a.original_url, ratio }
    : null;
}

// Commons images are stored at up to 1600–1920 px; the page shows them small, and
// ~600 full-size files made the top page ~10 MB. Send a 500 px standard thumbnail
// (Wikimedia's standard widths: 250, 330, 500, 960, 1280 …). Replace "500px-" with
// "960px-" in the URL where a larger one is needed.
const THUMB = 500;
export function commonsThumb(url: string, width: number | null) {
  const t = url.match(/^(https:\/\/upload\.wikimedia\.org\/wikipedia\/commons\/thumb\/.+\/)\d+px-([^/?]+)/);
  if (t) return `${t[1]}${THUMB}px-${t[2]}`;
  const o = url.match(/^https:\/\/upload\.wikimedia\.org\/wikipedia\/commons\/(\w\/\w\w)\/([^/?]+)/);
  if (o && (width ?? 0) > THUMB && !/\.svg$/i.test(o[2])) {
    const name = o[2];
    const tif = /\.(tiff?|pdf|djvu)$/i.test(name) ? ".jpg" : "";
    return `https://upload.wikimedia.org/wikipedia/commons/thumb/${o[1]}/${name}/${THUMB}px-${name}${tif}`;
  }
  return url;
}
