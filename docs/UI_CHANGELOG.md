# UI change log

What changed in the look and layout of the storefront (dodong.store), why, and how to undo it. Newest first.
Speed work has its own log: `PERFORMANCE_CHANGELOG.md`.

## Pin-only map (30 Dec 2026) - ordered by the owner

- The map on the contact page (and in `VisitBlock`) shows a pin at Cơ sở 2 and no Google place card, because that card misspells
  "Thường Vũ". The shop name, rating and reviews inside the map are gone with it. "Chỉ đường" is unchanged.
- The map opens at zoom 16. One step further out, Google labels a nearby temple with the same misspelling; that label is Google's.
- **Undo:** put the old `MAP_EMBED_SRC` back in `src/lib/constants.ts`. **Test:** `src/lib/place-name.test.ts`.

## "Thường Vũ" spelled correctly (29 Dec 2026) - ordered by the owner

- The neighbourhood of Cơ sở 2 is written "Thường Vũ" everywhere: contact page, map caption and title, footer, registered address
  (footer, contact, privacy policy) and `llms.txt`. Google's own label inside the map comes from Google Maps, not from this site.
- **Test:** `src/lib/place-name.test.ts` fails on any other spelling.

## Site audit: clear fixes (29 Dec 2026) - ordered by the owner

Source: `AUDIT-FIXES.md` in the design handover artifact. The proposals in `AUDIT.md` are not part of this.

- **Cards:** one 19:10 photo box at every width, the whole painting inset on a matte with its own shadow (`ProductCard.tsx`).
- **Listing:** one line above the grid says what the prices cover. It is hidden while a visible card is on sale, because that card
  shows one price. The size guide link fills the empty cells of the last row; when the row is full it keeps its own row.
- **Product page:** option label and hint share one row and the spacing is tighter: "Mua ngay" ends at 777px at 1440 (was 941px).
- **Gallery:** photos are named in `src/lib/gallery-photos.ts`, by CMS image id. **A new or replaced photo shows as "Ảnh n" until
  its id is added there.** The two close-ups belong to Cội Nguồn only.
- **Floating Zalo and phone buttons:** hidden from 1024px on product pages and `/contact`.
- **Checkout, confirmation, order lookup:** 120px photos (96px on phones), prices never wrap; checkout repeats `TRUST_TICKS`.
- **Cart photos** 19:10. **Guides:** date and read time on every card, excerpt on the lead card; article panel in two columns on tablets.
- **Contact:** the map says "Cơ sở 2, Thường Vũ", in a bar above it so Google's own controls stay clear.
- **Policies:** the support card fills the empty cells, whatever the number of policies.
- **Top bar:** 13px from 372px, 12px below, always one line; below 345px it leaves out "Gia Bình".
- **Admin:** 19:10 uncropped photos in the product list and on order lines; no leading dot before the payment method.
- **Test:** `tests/site-audit.spec.ts`, `src/lib/gallery-photos.test.ts`.

**Undo:** revert the merge.

## Home page: no number on the "see all" button (29 Dec 2026) - ordered by the owner

- The button under the paintings (phone, tablet) and the link beside the title (desktop) read "Xem tất cả mẫu tranh". No product
  count, typed or from the catalogue, may appear there. This replaces the "N mẫu tranh" rule of the release below.
- The arrow behind section links is hidden from screen readers, so the accessible name is the text alone.
  A second release the same day put back the space before the arrow, which the first one lost.
- `CategoryTilesSection.tsx` (unused) no longer puts a product count beside "Xem tất cả".
- **Test:** `tests/homepage-flow.spec.ts` checks the exact text of both variants with 3, 5, 7, 8 and 10 paintings.

**Undo:** revert the merge.

## Home page: one flow on every screen (29 Dec 2026) - ordered by the owner

Source: `HOMEPAGE.md` in the design handover artifact, changed where the owner's list of the same day differs (marked *).

- **Order, the same on phone, tablet and desktop:** banner, paintings, trust, occasions, size picker, craft*, photos*,
  articles, footer (`HomeClient.tsx`). Each block carries `data-home`, and one place sets the gaps: 32px on phones, 40px from
  768px; banner to paintings 12 / 20px; paintings to trust 20 / 24px. Section titles 20/28 and 24/32.
- **Paintings:** 6 below 1024px, 8 from there (`SHOWN_SMALL`, `SHOWN_LARGE`), photo box 19:10, nothing between them.
- **"Xem tất cả N mẫu tranh"***: replaced the same day, see above; the button has no number.
- **Trust:** one strip after the paintings; `PhoneTrust` and the tablet text line are gone.
- **Occasions:** one set of cards; the thumbnails come from the CMS paintings (the fixed `OCCASION_THUMBS` are gone).
- **Craft on phones:** icon and name only, two columns. `/craft-village` keeps the descriptions.
- **Photos:** 5 instead of 7.
- **Banner:** D unchanged. G has smaller gaps in its text column and now also serves tablets, 240px high.
- **Same day, second release:** on tablets wider than 768px the banner photo grew past the 240px card; it is now capped at 204px.
- **Campaigns*:** the block between banner and paintings is no longer on the home page, because nothing may sit there. A live
  campaign still shows on the painting cards (badge, sale price, end date). `CampaignsSection.tsx` is kept, unused.
- **Counts:** "8 công đoạn" in the admin and the sizes in the buying guide now come from the data; unused texts with other
  numbers ("20+ bước", "900 năm", "Trên 1000 năm") are deleted.
- **Test:** `tests/homepage-flow.spec.ts` fails when anything is slipped in between the banner and the last painting, or the
  order changes. It also runs with 3, 5, 7, 8 and 10 paintings.

**Undo:** revert the merge.

## Admin: on/off switch of the Messenger bot (29 Dec 2026) - ordered by the owner

- New page `/admin/bot` ("Bot Messenger", under Bán hàng): one card per Facebook Page with the current state, who changed it
  and when, a button with a question before it acts, and the last ten changes. The state always comes from the server.
- The bot asks the shop API before each message, so a change counts from the next message.
- Storefront pages: no change.

**Undo:** revert the merge. The bot keeps the last state it read; to have it always on, empty `BOT_SWITCH_URL` on the server.

## Phone banner: the whole headline always shows (29 Dec 2026) - approved by the owner

- On an iPhone the first headline showed as "Tinh hoa đồng Việt -...": Safari broke it over four lines and the card cut
  everything after the third. The cut is gone and the card has room for four lines (`components/sections/PhoneBanner.tsx`).
- "A - B" headlines always start B on a new line. Font size, card height and photo are unchanged.
- Focusing a mark with the keyboard no longer shifts the card's content up by 14px.
- Keep banner headlines to about 40 characters: a fifth line would not fit.
- Test: `tests/phone-banner-headline.spec.ts`.

**Undo:** revert the merge.

## Phone banner: each mark opens its own banner (29 Dec 2026) - approved by the owner

- The tap areas of the three marks under the photo overlapped: the middle of mark 1 opened banner 2, the middle of mark 2
  opened banner 3. Each mark now has its own area (`components/sections/PhoneBanner.tsx`). The look is unchanged.
- The marks sit 22px apart, so an area is 22px wide (33px at the ends) and not the usual 44px. Swiping still works.
- Test: `tests/phone-banner-marks.spec.ts`.
- Same day, in the admin (no code): the three banners got three different straight-on painting photos.

**Undo:** revert the merge.

## Desktop home banner, direction G (28 Dec 2026) - PR #29, live

- From 1024px, all themes: a 320px cream card (`components/sections/DeskBanner.tsx`, `.desk-banner` in `globals.css`), values
  copied from the design file `banner-desk.jsx`, direction G. Dark-red headline, subtitle, solid "Xem ngay" button, thin
  marks with two small arrows; the CMS photo on the right with a soft shadow; at Tết, the gold peach blossom at
  20% behind.
- Side tiles, trust box and occasion tiles: unchanged. Phones: unchanged. Tablets keep the red banner.
- "Xem ngay" did nothing when clicked with a mouse, on tablet and desktop: the carousel took the click. Fixed.
- The old desktop settings of the red banner (branch, lights, sizes) are removed; its branch now loads on tablets only.
- Not as in the design file: its sample photo is a cut-out of the frame. The CMS photo is a portrait shop photo with a
  person beside the painting and a printed caption above it, so it keeps the framing used on phones.

**Undo:** revert the merge (this also brings the click fault back).

## Phone home banner, direction D (28 Dec 2026) - PR #25 and #26, live

**Why:** the red banner filled most of the first phone screen, so the first prices sat below it.

- Below 768px, all themes: a 140px cream card (`components/sections/PhoneBanner.tsx`, colours `.phone-banner` in
  `globals.css`). Headline and an underlined "Xem ngay" on the left, the CMS photo on the right with a soft shadow, one
  thin mark per banner. No arrows. `dong-dem` uses its own card colour.
- The four trust points moved from under the banner to directly under the first two paintings (`PhoneTrust`). They were
  under all four for a few hours; the owner corrected it.
- At 390 x 680 the first painting photo starts at 318px and the first row's prices end at 479px, above the call bar at 630.
- Speed on a simulated phone (3x slower processor, 9 Mbit/s): banner photo at 1.7 s with #25, 1.4 s with #26.
- Portrait shop photos keep the framing that hides the printed caption, also before the photo's shape is known.
- Swiping a carousel with a finger moved two slides at a time (touch and pointer events both counted). Now one.
- Phones no longer load the red background picture, and ask for an 828px photo instead of 1400px.
- Phones fetch the first banner photo before the painting cards; the branch beside the tablet and desktop banner is fetched
  last (it was fetched first, on phones too).
- Tablet and desktop: unchanged.

**Undo:** revert the merge.

## SEO dashboard in the admin (28 Dec 2026) - PR #24, design A, live

- New admin page `/admin/seo` ("SEO và lượt truy cập", under Tiếp thị): Search Console and GA4 numbers for 7 or 28 days,
  daily chart, top queries, pages and channels, pages on Google (x of the sitemap's pages) and sitemap status.
- Until Google access is given, each part shows the steps for the owner instead of numbers.
- The API reads Google once a day at 06:00; the page never does. Details: `docs/SEO_DASHBOARD.md` in the API repository.
- Files: `app/admin/seo`, `components/admin/seo`, `lib/admin-seo.ts`. No customer page changed.

**Undo:** revert the merge. The API part can stay; it does nothing without a key.

## Two painting articles, engraving removed (28 Dec 2026) - PR #22, live

**Why:** the owner approved the search texts for Mã Đáo Thành Công and Ngọc Đường Phú Quý, and the shop does not offer
engraving.

- `/products/ma-dao-thanh-cong` and `/products/chim-cong`: search title, description, article and questions, word for
  word, folded under "Mô tả sản phẩm" like Cội Nguồn. Data: `lib/ma-dao-seo.ts`, `lib/ngoc-duong-seo.ts`; list of
  paintings with a text and their links: `lib/product-seo.ts`. `CoiNguonSeoContent` became `ProductSeoContent`.
- Links both ways: the two pages link to the housewarming and hanging guides; the choosing guide links to three paintings.
- The set with couplets and LED light (7,5 / 12,5 / 18 triệu) is text only. It is ordered on Zalo, not in the cart.
- Engraving: the hidden texts and their switch `SHOW_ENGRAVE` are deleted, with the texts still visible in the choosing
  guide (one paragraph, one answer) and `llms.txt` (two lines). `lib/no-engraving.test.ts` keeps it out.
- Shop settings (admin, Giao diện theo mùa): the Christmas banner description lost the same offer; it is now
  "Tranh đồng chạm tay." The 404 page is built once per release, so it needs a release after such a change.
- The sitemap date of a painting follows its text (`updated`) when that is newer.

**Undo:** revert the merge.

## Customer photo rows on phones (28 Dec 2026) - PR #21, live

**Why:** the live review after PR #20 found the same kind of gap under "Ảnh khách hàng" on painting pages: two photos per
row, so one or three photos left half a row empty (Vinh Quy Bái Tổ, Thuận Buồm Xuôi Gió, Ngọc Đường Phú Quý).

- Odd number: the first photo takes a whole row at 16:9. Even number, tablet and desktop: unchanged.

**Undo:** revert the merge.

## Single photo fills the phone screen (28 Dec 2026) - PR #20, live

**Why:** the owner's iPhone showed an empty gap to the right of the photo on Vinh Quy Bái Tổ. Since PR #16 every phone
photo was 295px wide so the next one peeks in, but six of the seven paintings have only one photo.

- One photo: full width at 19:10 on phones. Several photos: unchanged (295px, the next one peeks in).
- A wrapped painting name no longer ends in a single word (`keepLastWords` in `lib/short-title.ts`; page title and cards).

**Checked before release:** all seven paintings at 320, 393, 430 and 600px; swipe and zoom; cart test; 163 unit tests.
Lesson: test the painting page with a one-photo painting too, not only Cội Nguồn.

**Undo:** revert the commit.

## Hallmark review fixes (28 Dec 2026) - PR #19, approved by the owner

**Why:** the owner asked for a review with the Hallmark skill (its "audit" mode). Two real faults and three small
improvements came out of it. Its other rules (fewer words per screen, no arrows, bigger gaps) go against the approved
dense design and were not followed.

| Where | Before | Now |
|---|---|---|
| Phone menu | closed, it still held 16 invisible Tab stops; close button without a name | closed = `inert`; open = focus goes in, stays in, Escape closes, focus returns to the menu button |
| Keyboard outline | dark red on the dark red bar, banner and footer; browser default on content pages | gold on dark bands (`.on-dark`), accent on light, on every shop page |
| `/craft-village` from 1024px | right 40% empty, two titles of the same size | contents list and the article's painting beside the text; second title is a smaller subtitle. Text unchanged |
| Empty saved page | "?" mark | heart |
| Empty cart and saved | one button | also four paintings with the shop's prices (`PaintingSuggestions`) |
| Empty cart while loading | footer jumped down (0.12 on tablets, 0.14 in a narrow window) | footer stays still (0) |
| Size slider (home) | pale gold outline on cream | dark red outline |

For a new dark band, add the class `on-dark` so the outline shows.

**Checked before release:** menu on four pages (focus goes in, stays in, Escape and a tap outside close it); outline on
five pages in all four themes; other main pages the same as the live site at 1440 and 768; no sideways scrolling at 320,
360 and 390; cart test, 163 unit tests, type check, lint and build pass.

**Not checked:** a real iPhone or Android phone, a screen reader.

**Undo:** revert the merge of PR #19.

## Phone density (26 Dec 2026) - PR #16, live

**Why:** the owner found the text too big and too little information per screen. Most customers are on phones.

**Reviewed by:** two separate reviews of every customer page on the live site at 390 x 680 (design-taste-frontend and
ui-ux-pro-max), merged. A second full review followed the changes.

**Cause:** text size was part of it. Fixed bars took about 30% of the first screen, the footer was longer than a screen,
and gaps between sections were 40px.

### Phone type scale (below 768px; from 768px everything keeps its old size)

| Role | Before | Now |
|---|---|---|
| Page title | 22 | 20 (article title 24 to 22) |
| Section title | 22 | 18 |
| Shop text, buttons, specs | 16 | 15 (`text-body`, token `--text-body` in `globals.css`) |
| Long articles | 17, line 29 | 16, line 26 |
| Product price | 28 | 24 |
| Card name / card price | 14 / 16 | unchanged |
| Form fields | 16 | unchanged: iOS zooms in on anything smaller |

Use `text-body` for normal shop text, not `text-[16px]`.
The ui-ux-pro-max review advised 16px for all body text; 15px was chosen for short text because of the owner's feedback.
To go back, set `--text-body` to 16px in the phone media query.

### Layout

- **Header:** only the logo row stays on scroll; the search row scrolls away. Info bar, header and call bar are slimmer.
- **Breadcrumbs:** two-level paths are hidden on phones (they repeat the title). Structured data stays.
- **Footer:** tighter; directions and effects toggle share a row.
- **Home:** 28px between sections (was 40). "Tranh theo dịp" is a 2 x 2 grid with pictures (four in a row on tablets).
- **Lists:** smaller row gap.
- **Painting page:** photo box fits the painting, camera link and counter on one row, zoom label is an icon at the corner.
- **Cart:** small photo beside the name and options; price, quantity and links below.
- **Guides, policies, how to buy, contact, checkout:** tighter padding; call and Zalo buttons side by side (from 375px).

### Fixed on the way

- Contact form placeholder text was too pale; it now uses the site's placeholder colour (also on desktop).
- Link lists in articles were 23px high; now 44px on phones.
- `/saved`: the footer jumped when the list loaded.

### Page length in screens (390 x 680)

| Page | Before | Now |
|---|---|---|
| Home | 7.0 | 6.1 |
| All paintings | 3.5 | 3.0 |
| Painting, Cội Nguồn | 8.7 | 7.5 |
| Painting, Ngọc Đường | 7.4 | 6.4 |
| Cart, one painting | 3.0 | 2.3 |
| Checkout | 2.4 | 2.3 |
| Guide list | 3.7 | 3.1 |
| Longest guide | 18.9 | 16.4 |
| Hanging guide | 9.9 | 8.5 |
| Craft village | 11.5 | 9.8 |
| How to buy | 3.0 | 2.4 |
| FAQ | 2.8 | 2.4 |
| Contact | 3.6 | 3.2 |

First screen of `/products`: 4 prices visible, was 2.

### Checked

- Types, lint (0 errors), 163 unit tests, production build.
- No sideways scrolling at 320, 360, 390, 768 and 1440. All four themes viewed on phone.
- Desktop (1440) and tablet (768) compared pixel by pixel with the live site on 15 pages: only the contact placeholder
  colour and the tablet "Tranh theo dịp" row differ.
- Menu, share sheet, photo zoom, search, checkout errors, order lookup, empty cart and 404 viewed on phone.
- Cart browser test (add, double tap, quantity, remove, undo, saved) passes on phone and desktop. It needs an idle
  computer: on a busy one its timing checks fail, on the live site too.
- Speed before release (simulated phone, time to main picture): home 0.64 s, list 1.14 s, painting 1.12 s.
  After: 0.64, 1.21 and 1.20 s. Shorter pages bring one more photo (about 90 KB) close enough to load early.
- Live after release: 31 pages answer 200, 144 of 144 prices right, cart and checkout totals right, no order placed.

**Not checked:** a real iPhone or Android phone; the order-success screen, bank-transfer panel and a real order's detail
page (they need a real order).

**Undo:** revert the merge commit. Before this change `main` was b8dc449.

## Phone home and saved pages (26 Dec 2026) - PR #15, live

- Banner photo fills the full width, arrows at its edges, title and button in one row. No lantern or branch on phones.
- Four promises in two columns. Card photo box 19:10 below desktop width.
- Saved page: one row per painting, heart off the artwork, full-width button after the list.
- Undo: revert b8dc449. Before it `main` was 9dc237e.
