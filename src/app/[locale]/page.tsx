import Link from "next/link";
import { notFound } from "next/navigation";
import { isLocale, locales, nativeNames } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionaries";
import { cacheLife, cacheTag } from "next/cache";
import { publicClient } from "@/lib/supabase";

// Cached for an hour, and refreshed right after each crawl via /api/revalidate.
async function getTotals() {
  "use cache";
  cacheLife("hours");
  cacheTag("entries");
  const db = publicClient();
  if (!db) return { total: null, lastRun: null };
  const [{ count }, { data: runs }] = await Promise.all([
    db.from("entries").select("id", { count: "exact", head: true }),
    db.from("crawl_runs").select("finished_at").eq("status", "ok").order("finished_at", { ascending: false }).limit(1),
  ]);
  return { total: count ?? 0, lastRun: runs?.[0]?.finished_at ?? null };
}

export default async function Home({ params }: PageProps<"/[locale]">) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const t = getDictionary(locale);
  const { total, lastRun } = await getTotals();

  return (
    <main className="page">
      <nav className="langs" aria-label="Language">
        {locales.map((l) => (
          <Link key={l} href={`/${l}`} lang={l} aria-current={l === locale ? "page" : undefined}>
            {nativeNames[l]}
          </Link>
        ))}
      </nav>
      <h1 className="title">LOVE &amp; PEACE PORTAL</h1>
      <p className="body">{t.catch}</p>
      <p className="figure-xl">
        {total === null ? "—" : total.toLocaleString(locale)}
        <span className="heading"> {t.entries}</span>
      </p>
      {lastRun && (
        <p className="small">
          {t.updated} {new Date(lastRun).toLocaleString(locale, { timeZone: "Asia/Tokyo", timeZoneName: "short" })}
        </p>
      )}
    </main>
  );
}
