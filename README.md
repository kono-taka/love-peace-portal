# LOVE & PEACE PORTAL

人類が「LOVE & PEACE」へ寄せてきた関心を集める。

- `src/` — サイト（Next.js、8言語、アラビア語は右から左）
- `supabase/migrations/` — データベース定義（出典・画像の権利情報・多言語全文検索・収集ログ）
- `crawler/` — 収集（GitHub Actions で毎日実行、何度回しても重複しない）
- `seed/` — 試作版の手作りデータ（92件、すべて未確認）
- `docs/SETUP.md` — 本番環境の立ち上げ手順

```
npm install
npm run dev        # http://localhost:3000
npm run crawl      # 収集（SUPABASE_URL / SUPABASE_SERVICE_ROLE_KEY が必要）
npm run seed       # 試作版データの投入
```
