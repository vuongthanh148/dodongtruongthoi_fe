# Backend work needed by the CMS design of 22/12/2026

The CMS screens (home page, seasonal themes, customer photos, product editor) use only what `dodongtruongthoi_be`
offers today. The parts of the design below need backend work, so their controls are **not shown**: a control that
saves nothing would mislead the shop.

| Design | Needed in the backend | Then in the frontend |
|---|---|---|
| Customer photo → painting ("Sản phẩm", "2 ảnh chưa gắn sản phẩm") | `customer_photos.product_id` (nullable, FK to `products`), accepted by `POST` and `PUT /admin/customer-photos`, returned by `GET /customer-photos` | Select and warning in `/admin/customer-photos`; show a painting's own photos on its product page |
| "Ảnh theo kích thước": one straight-on photo per size | `product_images.size_code` (nullable), or a `role` column with the value `front` plus the size | Three photo slots in the product editor; `lib/room-photos.ts` reads the slot instead of the file name `front` |
| "Dịp tặng" checkboxes on a painting | `products.occasions text[]`, with the ids of `lib/listing-occasions.ts` (`housewarming`, `altar-room`, `longevity`, `grand-opening`) | Checkboxes; the listing reads the product instead of the fixed list |

## Possible with today's settings API, not built yet

- **Suggested size per wall width.** The limits (2.6 m, 3.4 m) are fixed and tested in `lib/room-fit.ts`.
- **Workshop video.** There is no video yet, and the home page has no block for it.
- **"Khắc tên, khắc logo" for the whole site.** This is `SHOW_ENGRAVE` in `lib/features.ts`, read by static texts and
  SEO data at build time. Changing it takes a deploy.

## Settings key added by the frontend

`home_config`: JSON text, for example `{"sizePicker":true,"customerPhotos":true,"craftSteps":true}`. A missing key or a
missing field means "show". When the size picker is hidden, the links to it on the listing and in the side tile still
open the home page. Parsed in `src/lib/home-config.ts`.

## Worth fixing on its own

`PUT /admin/products/{id}/skus` accepts a price of 0. The editor now refuses to save an empty price, but the API should
reject it too.
