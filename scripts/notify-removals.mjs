// Opens a GitHub issue for each new removal request, so たか is notified by GitHub.
// The issue holds the URL and relation only; the email address and message stay in the database.
import { createClient } from "@supabase/supabase-js";

const db = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE_KEY, { auth: { persistSession: false } });
const repo = process.env.GITHUB_REPOSITORY, token = process.env.GITHUB_TOKEN;
const ROLE = { owner: "ページ・サイトの運営者", rights_holder: "画像の権利者", depicted: "写っている本人", other: "その他" };

const { data, error } = await db.from("removal_requests").select("id, created_at, page_url, role, lang")
  .is("notified_at", null).order("id").limit(50);
if (error) throw error;
for (const r of data) {
  const body = [
    `削除のご依頼が届きました（#${r.id}、${r.created_at}）。`, "",
    `- 対象: ${r.page_url}`, `- 関係: ${ROLE[r.role] ?? "未選択"}`, `- 言語: ${r.lang ?? "-"}`, "",
    `連絡先と内容は Supabase の removal_requests テーブル（id = ${r.id}）にあります。`,
    "OGP画像なら assets の該当行を rights_status = 'rejected' にすると表示されなくなります。対応後、status を done にしてください。",
  ].join("\n");
  const res = await fetch(`https://api.github.com/repos/${repo}/issues`, {
    method: "POST",
    headers: { Authorization: `Bearer ${token}`, Accept: "application/vnd.github+json" },
    body: JSON.stringify({ title: `削除のご依頼 #${r.id}`, body, assignees: ["kono-taka"] }),
  });
  if (!res.ok) throw new Error(`issue ${res.status} ${await res.text()}`);
  const { error: ue } = await db.from("removal_requests").update({ notified_at: new Date().toISOString() }).eq("id", r.id);
  if (ue) throw ue;
  console.log(`notified #${r.id}`);
}
console.log(`new requests: ${data.length}`);
