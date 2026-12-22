# Backend work needed by the CMS design of 22/12/2026

Done on 22/12/2026 in `dodongtruongthoi_be`, branch `feat/cms-fields`: `customer_photos.product_id` (migration 039),
`products.occasions` (migration 040), and a price of 0 is rejected. One photo per size needed no backend change: see
`docs/ROOM_PHOTOS.md`. The CMS shows the painting select and the occasion checkboxes only when the API sends these fields.

## Possible with today's settings API, not built yet

- **Suggested size per wall width.** The limits (2.6 m, 3.4 m) are fixed and tested in `lib/room-fit.ts`.
- **Workshop video.** There is no video yet, and the home page has no block for it.
- **"Khắc tên, khắc logo" for the whole site.** This is `SHOW_ENGRAVE` in `lib/features.ts`, read by static texts and
  SEO data at build time. Changing it takes a deploy.

## Settings key added by the frontend

`home_config`: JSON text, for example `{"sizePicker":true,"customerPhotos":true,"craftSteps":true}`. A missing key or a
missing field means "show". When the size picker is hidden, the links to it on the listing and in the side tile still
open the home page. Parsed in `src/lib/home-config.ts`.
