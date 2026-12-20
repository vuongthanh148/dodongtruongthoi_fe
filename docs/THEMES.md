# Themes (Tết, Giáng sinh, default, Đồng đêm)

Four theme ids: `default | tet | christmas | dong-dem`. `tet` and `christmas` render the approved full-page seasonal designs
(ornaments in empty zones, same layout as the dense homepage). `default` and `dong-dem` are unchanged.

## 1. Which theme a visitor gets

Resolved on the server in `src/app/layout.tsx` via `resolveTheme()` (`src/lib/theme-config.ts`), on every request (no-store), so a CMS change shows on the next page load.

1. **Lock** – `SEASONAL_CHRISTMAS_ENABLED`. While `false`, `christmas` is never served to visitors: a CMS choice of "Giáng sinh", "auto" inside the Christmas window, or the schedule all resolve to `tet`.
2. **CMS override** – `/admin/themes` → `active_theme`: auto / default / tet / christmas / dong-dem.
3. **Schedule** – `theme_config.schedule` windows (seeded: Christmas 15/12–26/12, Tết 08/01–20/02; Asia/Ho_Chi_Minh).
4. **Fallback** – `FALLBACK_THEME = 'tet'` (outside every window, schedule off, or API down). After the season change it to `'default'` in `src/lib/theme-config.ts`.

### Preview without going live
Add `?theme=christmas` (or `tet`, `default`, `dong-dem`) to any URL. It is stored in `sessionStorage` for that tab only and shows a dark bar "Xem thử giao diện: … · Tắt". `?theme=auto` clears it. The preview works **even while Christmas is locked** (it is client side and does not go through the lock).

### Enable Christmas (next year)
- Vercel → project → Settings → Environment Variables → `NEXT_PUBLIC_ENABLE_CHRISTMAS` = `1` (Production) → redeploy (NEXT_PUBLIC_* is baked at build time); **or** set `SEASONAL_CHRISTMAS_CONSTANT = true` in `src/lib/theme-config.ts`.
- Then in CMS choose "Giáng sinh" (forced) or "Tự động theo lịch" (15/12–26/12). Update the greeting year in `src/lib/seasonal.ts` (`tile.sub`).
- To lock again: remove the env var (or set it to anything but `1`) and redeploy.

## 2. Architecture

| File | Role |
|---|---|
| `src/lib/theme-config.ts` | Theme ids, schedule, `resolveTheme`, lock, `FALLBACK_THEME`, CSS tokens (`themeVars`) and `seasonalVars()` (dark paint, `--inlay`, `--bar-pattern`, `--gutter-pattern`, `--page-wash`, `--nav-rule`, `--surface-sheen`, gold border…) for tet/christmas only |
| `src/lib/seasonal.ts` | Pure data: every ornament path, size, offset and copy per theme (`SEASONAL.tet` / `SEASONAL.christmas`) |
| `src/components/theme/seasonal/` | `useSeasonal()` (null for default/dong-dem), `Orn`, `LightString`, `Glyphs` (blossom/holly), `TitleRule`, `GoldLine`, `GutterOrnaments`, `HeroOrnaments`, `GreetingTile`, `FooterStrip`, `FooterOrnaments`, `FxToggle`, `fx.ts` |
| `src/app/globals.css` (bottom section) | Theme-scoped CSS: info bar / footer pattern + inlay, nav rule, gold borders, hero background + reserved zone, quick-pick tile switching |
| `public/themes/v3/{tet,christmas}/*.webp` | Assets (below) |

Rules every ornament follows: `<img data-orn alt="" aria-hidden>`, `pointer-events:none`, absolutely positioned in an empty zone, shared shadow `drop-shadow(0 3px 5px rgba(70,15,8,.16))`.

Zones: side gutters (only ≥1424px viewport, gutter ≥72px), the banner's reserved right zone (180px desktop / 130–136 tablet / 54 phone; the CMS banner photo is kept out of it), empty cells at the end of the product grid, the 128/72px strip above the footer, the footer watermark, the tile "Khắc tên, khắc logo" corner (not on phones). The hero stays the CMS banner (title, copy, button, photo from the CMS); the seasonal clean background (`hero-d/m.webp`) shows behind it.

Retired for tet/christmas: `TetEdgeDecor`, the old seasonal `ThemeHero` art (`ThemeHero` still serves other themes with a themed banner), falling petals/snow (`ThemeEffects` returns nothing for them; Đồng đêm embers remain). Old files in `public/themes/*` are kept (CMS records may reference them) but unused by code.

Greeting tile ("Chúc Mừng Năm Mới" / "Giáng Sinh An Lành"): fills the cells left empty at the end of the product grid at 2 / 3 / 4 columns and links to Zalo. At column counts where it shows, the usual "Chọn nhanh theo dịp" tile steps aside; where the grid is already full, only the quick-pick tile shows (nothing is added).

## 3. Assets (`public/themes/v3/`, WebP with alpha, q85)

Tết (`tet/`): `den-long`, `cau-doi-trai`, `cau-doi-phai`, `lan`, `banh-chung`, `li-xi-quat`, `dao-hero`, `dao-hero-m`, `dao-chan`, `dao-chan-m`, `dao-dai-vang` (footer watermark), `phao-dai`, `phao-ngan`, `hero-d`, `hero-m`.
Giáng sinh (`christmas/`): `chau-treo`, `thong-hero`, `thong-hero-m`, `thong-chan`, `thong-chan-m`, `cay-thong`, `chuong`, `qua`, `vong`, `thong-vang` (tree-silhouette watermark), `hero-d`, `hero-m`.
Sources are the approved design PNGs (`assets/theme/tet-page`, `assets/theme/noel-page`). To replace an image, overwrite the file of the same name; sizes are set in `src/lib/seasonal.ts`.

## 4. Turning ornaments off

- **Visitor**: "Tắt hiệu ứng" link (info bar on tablet/desktop, footer on phones). Stored per tab in `sessionStorage` (`ddtt-fx-off`), sets `<html data-fx="off">`; every `[data-orn]` becomes `visibility:hidden` (layout does not move), colours and faint patterns stay.
- **Site-wide**: set the CMS theme to Mặc định (or change `FALLBACK_THEME` to `'default'` and use auto outside the windows). To drop only the ornaments while keeping the colours, add `[data-orn]{display:none}` to `globals.css`.

## 5. Tests
`npm run test:unit` (resolution, lock, fallback, token output). Visual/overlap checks: run `next start`, open `/?theme=christmas`, `/` (Tết), `/?theme=default`, `/?theme=dong-dem` at 375, 768, 1440.
