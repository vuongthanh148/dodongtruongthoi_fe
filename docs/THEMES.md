# Themes (Tết, Giáng sinh, default, Đồng đêm)

Four theme ids: `default | tet | christmas | dong-dem`. `tet` and `christmas` render the approved full-page seasonal designs
(ornaments in empty zones, same layout as the dense homepage). `default` and `dong-dem` are unchanged.

## 1. Which theme a visitor gets

Resolved on the server in `src/app/layout.tsx` via `resolveTheme()` (`src/lib/theme-config.ts`), on every request (no-store), so a CMS change shows on the next page load.

1. **Christmas switch** – `SEASONAL_CHRISTMAS_ENABLED`, currently **on** via `SEASONAL_CHRISTMAS_CONSTANT = true` in `src/lib/theme-config.ts`. If it is turned off, `christmas` is never served to visitors: a CMS choice of "Giáng sinh", "auto" inside the Christmas window, or the schedule all resolve to `tet`.
2. **CMS override** – `/admin/themes` → `active_theme`: auto / default / tet / christmas / dong-dem.
3. **Schedule** – `theme_config.schedule` windows (seeded: Christmas 15/12–26/12, Tết 08/01–20/02; Asia/Ho_Chi_Minh).
4. **Fallback** – `FALLBACK_THEME = 'tet'` (outside every window, schedule off, or API down). After the season change it to `'default'` in `src/lib/theme-config.ts`.

### Preview without going live
Add `?theme=christmas` (or `tet`, `default`, `dong-dem`) to any URL. It is stored in `sessionStorage` for that tab only and shows a dark bar "Xem thử giao diện: … · Tắt". `?theme=auto` clears it. The preview works **even when Christmas is locked** (it is client side and does not go through the lock).

### Christmas switch
- Christmas is **enabled** by `SEASONAL_CHRISTMAS_CONSTANT = true` in `src/lib/theme-config.ts`. In CMS choose "Giáng sinh" (forced) or "Tự động theo lịch" (15/12–26/12). Update the greeting year in `src/lib/seasonal.ts` (`tile.sub`) each year.
- To lock again: set the constant to `false` and leave `NEXT_PUBLIC_ENABLE_CHRISTMAS` unset (that env var = `1` would also enable it; it is baked at build time), then redeploy.

## 2. Architecture

| File | Role |
|---|---|
| `src/lib/theme-config.ts` | Theme ids, schedule, `resolveTheme`, lock, `FALLBACK_THEME`, CSS tokens (`themeVars`) and `seasonalVars()` (dark paint, `--inlay`, `--bar-pattern`, `--gutter-pattern`, `--page-wash`, `--nav-rule`, `--surface-sheen`, gold border…) for tet/christmas only |
| `src/lib/seasonal.ts` | Pure data: every ornament path, size, offset and copy per theme (`SEASONAL.tet` / `SEASONAL.christmas`) |
| `src/components/theme/seasonal/` | `useSeasonal()` (null for default/dong-dem), `Orn`, `LightString`, `Glyphs` (blossom/holly), `TitleRule`, `GoldLine`, `GutterOrnaments`, `SiteGutter`, `GreetingTile`, `FooterStrip`, `FooterOrnaments`, `FxToggle`, `fx.ts` |
| `src/app/globals.css` (bottom section) | Theme-scoped CSS: info bar / footer pattern + inlay, nav rule, gold borders, hero background + reserved zone, guide cards |
| `public/themes/v3/{tet,christmas}/*.webp` | Assets (below) |

Rules every ornament follows: `<img data-orn alt="" aria-hidden>`, `pointer-events:none`, absolutely positioned in an empty zone, shared shadow `drop-shadow(0 3px 5px rgba(70,15,8,.16))`.

Zones: side gutters (only ≥1424px viewport, gutter ≥72px), empty cells at the end of the product grid (lg and up only), the 128/72px strip above the footer, the footer watermark, the side-tile corner (lg and up only; the side tiles do not show below lg). The hero stays the CMS banner in every theme: card D on phones (`PhoneBanner`), card G from 768px (`DeskBanner`, 240px on tablets, 320px from 1024px). The red tablet banner with the painted background, branch and lights is gone since 29/12/2026; its files stay in `public/themes/v3/`.
The occasion cards (every width, all themes) show the photo of the occasion's first painting that no earlier card shows, zoomed in past the frame; they follow the CMS. Occasions live in one list, `src/lib/listing-occasions.ts`.

### Site-wide vs homepage-only
**Site-wide (every storefront page; tet/christmas only, other themes render nothing):**
- Page glow + gutter pattern: class `.dd-page` (CSS in `globals.css`, scoped to `[data-theme tet|christmas]`) on the outer wrapper of home (`HomeClient`), `ListingView`, `CategoriesPageClient`, `ProductDetailClient` (main + loading), cart, checkout, saved, `OrderPageShell`, `ContentPageShell` (also 404, FAQ, guides, contact, policies…). Wrappers that need the page colour use inline `backgroundColor` (not the `background` shorthand), so the class can set `background-image`. A new page wrapper needs `dd-page` to get the glow.
- Margin ornaments (≥1424px): `SiteGutter` mounted once in `app/layout.tsx` inside `ThemeProvider`; an absolute 440px box at the top of `<body>` (`.dd-gutter-page`, shifted 40px under the preview bar). Skipped on `/admin` and `/checkout`.
- Ornament strip above the footer: rendered by the shared `Footer` (`FooterStrip`, prop `strip`, default true).

**Checkout exception:** theme colours, info bar and footer only (`.dd-page` glow stays, `<Footer strip={false}>`, no `SiteGutter`).

**Homepage only:** the faint gold drawing behind the banner from 768px (Tết), trust-row glyphs, occasion thumbnails, the first side tile decor, the greeting tile, and the Tết firecrackers beside "Ảnh khách hàng" (`<GutterOrnaments anchored />` inside `CustomerPhotosSection`).

Retired for tet/christmas: `TetEdgeDecor`, the old seasonal `ThemeHero` art (`ThemeHero` still serves other themes with a themed banner), falling petals/snow (`ThemeEffects` returns nothing for them; Đồng đêm embers remain). Old files in `public/themes/*` are kept (CMS records may reference them) but unused by code.

Greeting tile ("Chúc Mừng Năm Mới" / "Giáng Sinh An Lành"): shows from lg only, filling the cells left empty at the end of the 4-column product grid, and links to Zalo. Below lg it is not shown. In the other themes the "Tranh theo dịp" quick-pick tile (lg only) takes those empty cells instead; where the grid is full, nothing is added.

Trust strip: one box of cells with a 1px gold gutter at every width, right after the paintings (2 x 2 on phones, four in a row from 768px); a blossom/holly glyph per cell in the seasonal themes ("✓" in the accent colour in default and dong-dem). Guides: lg = three cards (gold border, 3px accent edge in the seasonal themes), below lg = plain list.

## 3. Assets (`public/themes/v3/`, WebP with alpha, q85)

Tết (`tet/`): `den-long`, `cau-doi-trai`, `cau-doi-phai`, `lan`, `banh-chung`, `li-xi-quat`, `dao-hero`, `dao-hero-m` (not used now), `dao-chan`, `dao-chan-m`, `dao-dai-vang` (footer watermark), `phao-dai`, `phao-ngan`, `hero-d`, `hero-m`.
Giáng sinh (`christmas/`): `chau-treo`, `thong-hero`, `thong-hero-m` (not used now), `thong-chan`, `thong-chan-m`, `cay-thong`, `chuong`, `qua`, `vong`, `thong-vang` (tree-silhouette watermark), `hero-d`, `hero-m`.
Sources are the approved design PNGs (`assets/theme/tet-page`, `assets/theme/noel-page`). To replace an image, overwrite the file of the same name; sizes are set in `src/lib/seasonal.ts`.

## 4. Turning ornaments off

- **Visitor**: "Tắt hiệu ứng" link (info bar on tablet/desktop, footer on phones). Stored per tab in `sessionStorage` (`ddtt-fx-off`), sets `<html data-fx="off">`; every `[data-orn]` becomes `visibility:hidden` (layout does not move), colours and faint patterns stay.
- **Site-wide**: set the CMS theme to Mặc định (or change `FALLBACK_THEME` to `'default'` and use auto outside the windows). To drop only the ornaments while keeping the colours, add `[data-orn]{display:none}` to `globals.css`.

## 5. Tests
`npm run test:unit` (resolution, lock, fallback, token output). Visual/overlap checks: run `next start`, open `/?theme=christmas`, `/` (Tết), `/?theme=default`, `/?theme=dong-dem` at 375, 768, 1440.
