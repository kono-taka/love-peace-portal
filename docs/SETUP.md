# 本番環境の立ち上げ手順

構成：GitHub（コード）→ Vercel（サイト公開）／ Supabase（データベース）／ Cloudflare（ドメイン）／ GitHub Actions（定期収集）

```
GitHub Actions（毎日 03:00 JST）── 収集 ──▶ Supabase ◀── 読み取り ── Vercel（Next.js）◀── Cloudflare DNS
        └──────────── 収集後にサイト更新を依頼（/api/revalidate）──────────────▲
```

## 1. Supabase（データベース）
1. https://supabase.com で New project。名前 `love-peace-portal`、リージョン Asia-Pacific（Singapore, ap-southeast-1 で作成済み）。
2. SQL Editor に `supabase/migrations/20261130000000_init.sql` を貼って実行。
3. Project Settings → API で次の3つを控える：Project URL、anon key、service_role key（service_role は秘密。サイト側には入れない）。

## 2. Vercel（サイト）
1. Add New → Project → GitHub の `love-peace-portal` を Import。
2. Environment Variables に追加：
   - `NEXT_PUBLIC_SUPABASE_URL` = Project URL
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY` = anon key
   - `REVALIDATE_SECRET` = 長いランダム文字列（`openssl rand -hex 32` など）
3. Deploy。

## 3. GitHub Actions（定期収集）
リポジトリ → Settings → Secrets and variables → Actions → New repository secret：
- `SUPABASE_URL` = Project URL
- `SUPABASE_SERVICE_ROLE_KEY` = service_role key
- `SITE_URL` = `https://lovepeace.hinoharahiro.com`（ドメイン設定前は Vercel の URL）
- `REVALIDATE_SECRET` = Vercel に入れたものと同じ値

初回の網羅収集：Actions → crawl → Run workflow → mode = `full`。以後は毎日自動で走ります。
試作版の92件を入れる場合は、ローカルで `.env` に上の値を入れて `npm run seed`（またはお願いしてください）。

## 4. Cloudflare（ドメイン）
1. Vercel → Project → Settings → Domains に `lovepeace.hinoharahiro.com` を追加。
2. Cloudflare → hinoharahiro.com → DNS → Add record：Type `CNAME`、Name `lovepeace`、Target `cname.vercel-dns.com`、Proxy status は **DNS only（灰色の雲）**。
3. 数分で Vercel 側が緑になり、HTTPS 証明書も自動で発行されます。

## 収集を増やすには
`crawler/sources/wikidata.mjs` の `QUERIES` に1件足すと、次の定期実行から収集対象に加わります。新しい種類の収集元（Wikipedia閲覧数、ニュース、SNS など）は `crawler/sources/` にファイルを足し、`crawler/run.mjs` に登録します。実行の記録はすべて `crawl_runs` テーブルに残ります。

## 画像の扱い
Commons の extmetadata でライセンスを判定し、PD・CC0・CC BY・CC BY-SA のみ公開（`rights_status = ok`）。ロゴ・紋章・旗・ジャケット写真は除外。作者・ライセンス・原典ページを必ず表示します。
