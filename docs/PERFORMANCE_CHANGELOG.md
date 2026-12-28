# Performance change log

How the storefront (dodong.store) was made faster, what each step gained, and what is left.
Newest first. Add an entry for every speed change: what, why, numbers before and after, how to undo it.

**Terms**

- **TTFB** (Time To First Byte): how long until the server starts to answer.
- **LCP** (Largest Contentful Paint): how long until the biggest item on the screen shows, usually the painting photo. Google calls 2.5 s or less good.

## Where we are (23 Dec 2026)

Same simulated phone on the live site (390×844 at 3x, 10 Mbps, 60 ms delay), median of 5 to 7 runs, on one day:

| Page | TTFB before | TTFB now | LCP before | LCP now |
|---|---|---|---|---|
| Home | 1.03 s | 0.10 s | 1.6 s | 0.6 s |
| Listing | 0.77 s | 0.10 s | 1.9 s | 1.2 s |
| Painting | 1.17 s | 0.11 s | 4.1 s | 1.1 s |

"Before" was measured on 23 Dec ahead of PR #8, so it already includes the 22 Dec work. On 20–22 Dec, home and listing took about 9 s to open.

## Methods used

| Method | Where |
|---|---|
| Keep finished pages and hand them out at once, renew in the background (static pages with a 60 s renewal, ISR) | Home, listing, categories, painting, content pages |
| Keep a one-minute server copy of API data | Product list, single painting, theme settings |
| Drop the copies as soon as something is saved in admin | `src/lib/product-list-refresh.ts` |
| Run the page server close to the API and database | `vercel.json`, region `sin1` (Singapore) |
| Ask the database once for all products, in parallel, not once per product | Backend `product_usecase.go` |
| Send photos at the size the screen needs, in the best format | Cloudinary `f_auto,q_auto,w_…`, `src/lib/image.ts` |
| Load the large original only when it is needed | Zoom on the painting page |
| Load photos further down the page later | `loading="lazy"` |
| A separate, smaller hero picture for phones | Seasonal theme heroes |

## Log

### 27 Dec 2026: italic fonts load only when needed (PR #17, live)

- **Why:** after the phone density release (PR #16) the main picture came about 0.07 s later on two pages. Four italic font
  files (about 120 KB) were also loaded first on every page, though only a few notes use italics.
- **What:** the italics are separate font families without preload (`src/app/layout.tsx`). `.italic` and
  `--font-accent-italic` in `globals.css` use them. The letters look the same.
- **Result** (same computer, live version against this one, two rounds of 7): first text 0.40 to 0.29 s on home, 0.37 to
  0.28 s on the list, 0.44 to 0.30 s on a painting page; main picture 1.23 to 1.07 s on the list, 0.82 to 0.78 s on a
  painting page, home unchanged. 55 KB less per page.
- **Live, before and after the release** (medians of 7): first text 0.49 to 0.36 s on home, 0.42 to 0.31 s on the list,
  0.46 to 0.34 s on a painting page; main picture 0.65 to 0.62, 1.20 to 1.19 and 1.20 to 1.11 s.
- **Undo:** revert the commit.

### 24 Dec 2026: API moved from Render to its own server (backend PR #4, `1dc4c70`)

- **What:** the Go API runs on a Lightsail server in Singapore at `https://api.dodong.store`. It never sleeps, sits next to the database, and keeps public shop data in memory for a minute. Orders and admin data are never kept.
- **Why:** Render's free server was slow on every call and slower still after a quiet period.
- **Numbers:** product list fetched from test points in Vietnam: Render 1.2 to 2.3 s, new server about 0.1 to 0.5 s. Page speed on a simulated phone did not change (home LCP 0.6 s, listing 1.2 s, painting 1.1 s), because pages were already cached. The gain is in cart, checkout, order lookup, admin, and page renewals.
- **Undo:** set `NEXT_PUBLIC_API_URL` in Vercel to `https://dodongtruongthoi-api.onrender.com` and redeploy, or roll back to deployment `dodongtruongthoi-qpohpu8jg`. Render stays on until at least 7 Jan 2027, and must not be turned off before TikTok is moved.
- **How to run it:** `deploy/lightsail/README.md` in the backend repository.

### 23 Dec 2026: painting pages cached (PR #9, `a5f4e31`)

- **Problem:** a painting page asked the API on every visit.
- **Change:** painting pages are built ahead and renewed at most once a minute, or at once after an admin save. New paintings are built on their first visit.
- **Result:** TTFB 1.02 → 0.11 s, LCP 2.1 → 1.1 s.
- **Also fixed:** when the backend fails, the last good page stays. Before, the page turned into a 404.
- **Undo:** revert PR #9.

### 23 Dec 2026: Singapore, cached theme settings, smaller photos (PR #8, `4ba8a35`)

- **Problem:** pages ran in the US while the database is in Singapore. The layout read the theme settings without a cache, so every page was rebuilt on every visit. Painting pages loaded the original photo.
- **Change:** functions run in Singapore; theme settings are kept for 60 s, with a long-lived spare copy; painting photos are sized to the screen, and the original loads only on zoom.
- **Result:** home TTFB 1.03 → 0.10 s, listing 0.77 → 0.09 s, painting LCP 4.1 → 2.1 s. Main photo on a phone 899 → 203 KB.
- **Found in testing:** with the backend off, a page fell back to the Christmas theme. The spare copy keeps the right theme, and `src/lib/keep-last-page.ts` stops an empty answer from replacing a good page.
- **Undo:** revert PR #8 (revert PR #9 first).

### 22 Dec 2026: product list loaded in one batch (backend `74832b8`)

- **Problem:** the API asked the database again for each product's sizes, prices, photos, reviews and campaigns.
- **Change:** everything is loaded for all products together and in parallel.
- **Result:** product list about 8 → 0.8 s live (9.4 → 1.4 s in a test with a 150 ms database delay). Answers unchanged.

### 22 Dec 2026: one-minute copy of the product list (PR #4, `e013ac6`)

- **Problem:** home, listing, category and preview pages each waited about 8 s for the product list.
- **Change:** the web server keeps one copy, renews it in the background, and drops it on admin saves. Related paintings and search use the same copy.
- **Result:** home and listing started loading in 1–2 s, down from about 9 s.

### 22 Dec 2026: fonts served from our own site (`19629a1`)

- **Change:** Noto Serif and Noto Sans are in the project, split into latin and vietnamese files.
- **Why:** builds failed at random when downloading fonts from Google. The aim was reliable builds; the effect on speed was not measured.

### 15 Dec 2026: phone version of the Tet hero (`8d014c7`)

- **Change:** phones get their own 16 KB picture. Later theme versions keep the same idea.

### 9 Dec 2026: the API keeps itself awake (backend `6104d6d`)

- **Problem:** the free Render server sleeps when idle, and waking it takes about a minute.
- **Change:** the API calls its own `/health` every 10 minutes.
- **Result:** after 22 quiet minutes it answered in 0.27 s. This does not wake the database.

### 24 Oct 2026: content visible without JavaScript (`ec232e8`)

- **Problem:** listing and painting pages showed nothing until JavaScript ran, although the server already had the data.
- **Change:** only the part that reads the web address waits for JavaScript (`SearchParamsBridge`).
- **Why it matters:** done for search engines, but the static pages above also depend on it.

### 4 Aug 2026: resized product photos (`191cb8c`)

- **Problem:** cards loaded raw 0.7–1.7 MB files.
- **Change:** photos go through Cloudinary (automatic format and quality, at most 800 px wide) and load lazily.
- **Result:** a 1.7 MB file became about 60 KB.

### 4 Aug 2026: ping to keep the backend awake (backend `fe28e45`)

- **Change:** a GitHub job calls the API every 10 minutes, because the first request after a quiet period took 30–50 s.
- **What we learned (23 Dec):** GitHub really runs it about every 8 hours, so it hardly helps.

## Rules to keep

- Do not add an uncached (`no-store`) fetch to the layout or a public page: it makes every visit slow again.
- A failed or empty API answer must never replace a good page. Throw an error, and Next.js keeps the last one.
- Any new admin screen that changes public content must drop the matching copy (`product-list-refresh.ts`).
- Never put an original Cloudinary link straight into a page.
- The browser still checks the current price after the page opens, so a copy that is a minute old corrects itself.

## Known limits

- After a quiet period, the first visitor may briefly see an older page, up to a day old.
- Neon sleeps after about 5 quiet minutes. The first uncached request then takes about 4.5 s (one measurement). Cached pages hide this; orders and admin do not.
- An unknown painting address still asks the API on its first visit (about 0.7 s).

## Not done yet

- Move the API to an always-on server in Singapore, and keep public data in the API's memory.
- Check the numbers on real customers' phones. Everything above is a simulated phone.

## How to measure

- Use the simulated phone settings above, a fresh browser for each run, ignore the first run and take the median.
- Measure the live site before and after on the same day, from the same place.
- `curl -sI https://www.dodong.store/products` should show `x-vercel-cache: HIT` (or `PRERENDER`/`STALE`) and `sin1`. `MISS` on every call means caching is broken.
- Read `finalResponseHeadersStart` for TTFB. Chrome's basic `responseStart` can look faster than it is.
