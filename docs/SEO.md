# SEO and AI-search setup (dodong.store)

## In code (done)
- Root metadata: Vietnamese title/description, robots (index, max-image-preview large), canonical, Open Graph, optional Google verification via `NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION`.
- Per-page metadata + canonical: `/faq`, `/craft-village`, `/how-to-buy`, `/guides`, `/guides/[id]`, `/contact`, `/coi-nguon`, products, categories (via `src/lib/seo.tsx`).
- Structured data: LocalBusiness (address, phone, hours, geo), Organization, WebSite, Product (+brand, seller), BreadcrumbList (product, category, article, landing page), FAQPage (`/faq`, `/coi-nguon`), Article (`/guides/[id]`), AggregateOffer on the landing page.
- `robots.txt`: public pages open; private pages closed; AI crawlers (GPTBot, OAI-SearchBot, PerplexityBot, ClaudeBot, Google-Extended...) named explicitly.
- `sitemap.xml`: static pages, landing page, categories, products, articles.
- `public/llms.txt`: facts to cite, absolute URLs, price range, warranty, "no reviews published" rule.
- `/coi-nguon`: plain-text facts + full price table (data in `src/lib/coi-nguon.ts`, same list as the Messenger bot's price matrix; update both).

### Content pages (design 22/12, phase 8)
- Routes (English slugs, Vietnamese only in displayed text): `/guides`, `/guides/<slug>`, `/faq`, `/policies`, `/policies/{delivery,warranty,payment}`, `/privacy-policy`, `/how-to-buy`, `/contact`, `/craft-village`. Returns and terms stay unpublished (`src/lib/policies.ts`).
- Articles live in `BLOG_POSTS` (`src/lib/content-data.ts`), in this order: `how-to-choose-coi-nguon`, `how-to-hang-a-painting`, `meaning-of-coi-nguon`, `gifts-for-parents`, `housewarming-gifts`. List, sitemap and Article JSON-LD read that one list. Old Vietnamese slugs redirect (`src/lib/redirects.ts`).
- `how-to-hang-a-painting` (22/12/2026, tag "Kinh nghiệm", draft text, shop to confirm the hook type): data in `src/lib/blog-how-to-hang.ts`, drawn by `HangArticleBody` (`BlogPost.custom = 'how-to-hang'`), cover = the living-room drawing (127×237 on 3 m), card/OG/Article image `/craft-detail/khung-go-va-nen-dong.jpg`. Meta description = first sentence of the intro (<=160). Unit test: `src/lib/blog-how-to-hang.test.ts`.
- `/faq` list = `siteFaq()` (`src/lib/pdp-faq.ts`, shares `BUY_FAQ` and the product-page answers); FAQPage JSON-LD uses the same `FAQ_ITEMS`, so visible text and data match.
- `/how-to-buy` has no HowTo JSON-LD (it never had one); add it only if it mirrors the five visible steps.

### Indexing fixes (24/12/2026)
- Breadcrumb JSON-LD on the visual breadcrumbs uses `SITE_URL` from `src/lib/constants.ts` (the old env fallback pointed at the wrong domain).
- Categories with no paintings get `robots: noindex, follow` (`src/lib/category-indexing.ts`); an empty product list (backend trouble) never triggers it.
- No `loading.tsx` on `/contact`, `/craft-village`, `/faq`, `/guides`, `/guides/[id]`, `/how-to-buy`: it put a second h1, header and footer in the static HTML. `/guides/[id]` is now static (`generateStaticParams` in its layout). `ContentState` is error-only.
- Sharing pictures (Open Graph) for `/craft-village`, `/how-to-buy`, `/guides`, `/faq`, `/contact` are real shop photos from `public/`.
- Sitemap `lastModified` uses true dates only: API `updated_at` for paintings and categories, article dates, and a hand-kept map for fixed pages in `src/app/sitemap.ts` (`FIXED_PAGE_DATES`). **Change those dates by hand when a page's text changes.** A missing date is left out, never the current time.
- Article images in `/guides/[id]` (og:image and Article JSON-LD) are built with `new URL(src, SITE_URL).href`, so an absolute Cloudinary `heroImage.src` is no longer glued onto the site domain.

## Not code (Thành / staff)
See the report in chat; keep this list in sync with it.
1. Google Search Console: add `https://www.dodong.store`, verify (env var above or DNS), submit `/sitemap.xml`, request indexing of the home page and `/coi-nguon`. Also Bing Webmaster Tools (feeds ChatGPT search and Copilot).
2. Google Business Profile: create/claim the showroom listing (address Làng Đại Bái, phone, hours, photos, category "Cửa hàng đồ đồng"/"Nghệ thuật"), same name/address/phone as the site everywhere.
3. Real reviews: ask real customers for Google reviews and send photos; never fake. Add them to the site only when real (then add Review/AggregateRating schema).
4. Real photos with descriptive file names and alt text for each product (current catalogue uses stock images; Google and AI cite real photos better).
5. Backlinks / mentions: Facebook, TikTok, YouTube, Zalo OA profiles linking to the site; local directories; press or blog mentions about làng nghề Đại Bái; craft-village associations.
6. Content: more real articles (care, choosing size, meaning of the motif, how the piece is cast), each with real photos and the workshop's own facts.
7. Confirm facts on `/coi-nguon` (prices, warranty, free shipping) match what the shop will honour; tell the developers when prices change.

## Measurement (GA4 + IndexNow)

### GA4
`@next/third-parties` `<GoogleAnalytics>` in `src/app/layout.tsx`, ID from `NEXT_PUBLIC_GA_ID` with a code fallback to `G-BCT2BFZE58` (so GA works even without the env var). Route-change pageviews come from GA4 enhanced measurement (history events). No GTM.

Set the env var explicitly in Vercel (Thành). `NEXT_PUBLIC_*` is inlined at **build** time, so a redeploy is required:
1. Vercel dashboard → project (dodongtruongthoi_fe) → **Settings** → **Environment Variables**.
2. **Create new**: Key `NEXT_PUBLIC_GA_ID`, Value `G-BCT2BFZE58`, Environments: tick **Production** only (add Preview if wanted) → **Save**.
3. **Deployments** tab → latest Production deployment → **⋯** → **Redeploy** → untick "Use existing Build Cache" → **Redeploy**.
4. Check: open https://www.dodong.store, DevTools → Network, filter `collect` (requests to `google-analytics.com/g/collect` with `tid=G-BCT2BFZE58`); or GA4 → Reports → Realtime.

### IndexNow
Key file: `public/db051e699be897f5aaf8da2177e5ad24.txt` → https://www.dodong.store/db051e699be897f5aaf8da2177e5ad24.txt. Only `https://www.dodong.store` URLs are ever submitted.

**Trigger 1 – products (automatic, admin UI).** After a successful save in `/admin/products/new` and `/admin/products/[id]`, the browser fires (non-blocking, failures only `console.warn`) `POST /api/indexnow/admin` with `Authorization: Bearer <admin token>` and `{"urls":["https://www.dodong.store/products/<id>","https://www.dodong.store/products"]}`. The route verifies the token server-side with `GET ${NEXT_PUBLIC_API_URL}/api/v1/admin/categories`; only a 2xx lets the submission through (401 otherwise). Returns `{ok,status,submitted}`.

**Trigger 2 – articles / static pages (GitHub Action, on deploy).** `.github/workflows/indexnow.yml` runs on `deployment_status` when `state == success` and `environment == Production` (how Vercel reports to GitHub). It checks out the deployed sha (depth 2) and runs `node scripts/indexnow-changed.mjs <sha>`, which maps the commit's changed files to URLs:
- `src/lib/blog-*.ts`, `src/lib/content-data.ts`, `src/app/guides/**` → `/guides` + every `/guides/...` URL in the live sitemap;
- other `src/app/<segment>/**` → `https://www.dodong.store/<segment>` (admin, api, components, cart, checkout, orders, saved, dynamic `[x]` segments ignored);
- nothing mapped → logs "nothing to submit", exit 0. The HTTP status is logged.

**Manual.**
- Workflow: GitHub → Actions → IndexNow → **Run workflow**, optional `urls` (space-separated).
- Script: `node scripts/indexnow-changed.mjs <sha> [--dry-run]` or `node scripts/indexnow-changed.mjs --urls "<url> <url>"`; `--dry-run` prints URLs without POSTing. `node scripts/indexnow-submit.mjs [url ...]` (no args = whole sitemap) is unchanged.
- Endpoint: `POST /api/indexnow` with `Authorization: Bearer $INDEXNOW_SUBMIT_TOKEN` and `{"urls":[...]}` (env var in Vercel; disabled without it; no urls = whole sitemap).


### Activating the article trigger (one-time, needs GitHub access)
The workflow file is kept at `docs/ci/indexnow.yml` because the deploy bot's GitHub token cannot create workflow files.
To turn it on: GitHub → vuongthanh148/dodongtruongthoi_fe → Add file → Create new file → name `.github/workflows/indexnow.yml` → paste the contents of `docs/ci/indexnow.yml` → Commit to `main`.
Test it: Actions → IndexNow → Run workflow → urls = `https://www.dodong.store/guides` → the log should end with `IndexNow: 1 URLs -> HTTP 200` (or 202).
Until then, after publishing an article run `node scripts/indexnow-submit.mjs https://www.dodong.store/guides/<slug>`.
