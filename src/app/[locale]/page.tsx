import { redirect } from "next/navigation";

// The site is public/live/index.html; /ja, /en … are sent to "/" by src/proxy.ts before they
// reach this page. It stands in only so the route exists and reads nothing: it used to count the
// database while the build prerendered /ja … /ar, and every deploy failed whenever the database
// was busy (2026-12-01/02, "use cache" took too long during prerendering).
export default function Home() {
  redirect("/");
}
