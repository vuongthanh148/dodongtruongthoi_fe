# SEO and AI-search setup (dodong.store)

## In code (done)
- Root metadata: Vietnamese title/description, robots (index, max-image-preview large), canonical, Open Graph, optional Google verification via `NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION`.
- Per-page metadata + canonical: `/faq`, `/lang-nghe`, `/huong-dan-mua-hang`, `/cam-nang`, `/cam-nang/[id]`, `/lien-he`, `/tranh-dong-coi-nguon`, products, categories (via `src/lib/seo.tsx`).
- Structured data: LocalBusiness (address, phone, hours, geo), Organization, WebSite, Product (+brand, seller), BreadcrumbList (product, category, article, landing page), FAQPage (`/faq`, `/tranh-dong-coi-nguon`), Article (`/cam-nang/[id]`), AggregateOffer on the landing page.
- `robots.txt`: public pages open; private pages closed; AI crawlers (GPTBot, OAI-SearchBot, PerplexityBot, ClaudeBot, Google-Extended...) named explicitly.
- `sitemap.xml`: static pages, landing page, categories, products, articles.
- `public/llms.txt`: facts to cite, absolute URLs, price range, warranty, "no reviews published" rule.
- `/tranh-dong-coi-nguon`: plain-text facts + full price table (data in `src/lib/coi-nguon.ts`, same list as the Messenger bot's price matrix; update both).

## Not code (Thành / staff)
See the report in chat; keep this list in sync with it.
1. Google Search Console: add `https://www.dodong.store`, verify (env var above or DNS), submit `/sitemap.xml`, request indexing of the home page and `/tranh-dong-coi-nguon`. Also Bing Webmaster Tools (feeds ChatGPT search and Copilot).
2. Google Business Profile: create/claim the showroom listing (address Làng Đại Bái, phone, hours, photos, category "Cửa hàng đồ đồng"/"Nghệ thuật"), same name/address/phone as the site everywhere.
3. Real reviews: ask real customers for Google reviews and send photos; never fake. Add them to the site only when real (then add Review/AggregateRating schema).
4. Real photos with descriptive file names and alt text for each product (current catalogue uses stock images; Google and AI cite real photos better).
5. Backlinks / mentions: Facebook, TikTok, YouTube, Zalo OA profiles linking to the site; local directories; press or blog mentions about làng nghề Đại Bái; craft-village associations.
6. Content: more real articles (care, choosing size, meaning of the motif, how the piece is cast), each with real photos and the workshop's own facts.
7. Confirm facts on `/tranh-dong-coi-nguon` (prices, warranty, free shipping) match what the shop will honour; tell the developers when prices change.

## Measurement (GA4 + IndexNow)
- GA4: `@next/third-parties` `<GoogleAnalytics>` in `src/app/layout.tsx`, ID from `NEXT_PUBLIC_GA_ID` (G-BCT2BFZE58; set it in Vercel Production env, code falls back to the same ID). Route-change pageviews come from GA4 enhanced measurement (history events). No GTM.
- IndexNow: key file `public/db051e699be897f5aaf8da2177e5ad24.txt` → https://www.dodong.store/db051e699be897f5aaf8da2177e5ad24.txt. Submit with `node scripts/indexnow-submit.mjs [url ...]` (no args = whole sitemap), or `POST /api/indexnow` with `Authorization: Bearer $INDEXNOW_SUBMIT_TOKEN` and `{"urls":[...]}` (set that env var in Vercel; endpoint is disabled without it). Call it after publishing/updating articles or products.
