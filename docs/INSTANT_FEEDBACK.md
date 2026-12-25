# Instant feedback and light motion

Rule: the screen always shows what is really stored (cart and saved list live in `localStorage`, read through `useCart()` / `useSaved()` in `src/lib/use-stored.ts`). A write that fails never appears, so there is nothing to roll back. Prices, totals and order status come only from the shop's server.

## Instant surfaces

| Surface | Shows at once | Confirmed by | On failure | Undo |
| --- | --- | --- | --- | --- |
| Add to cart (product page) | label rolls to "Đã thêm ✓" for 1.6 s, a small copy of the photo flies to the cart icon, only while the same size/options are chosen (another choice shows the normal button and can be added at once) | the `localStorage` write returning true | no "Đã thêm"; alert "Chưa lưu được. Trình duyệt đang chặn lưu dữ liệu." (`StorageAlert`: scrolls itself to the middle of the screen on every failure) | no |
| Buy now | goes to /cart | same write | stays on page, same alert | no |
| Heart (product page) | outline stays, the fill grows (or shrinks) inside it | the write | heart unchanged, same alert | tap again |
| Header / top bar badges | new count right after add/remove (also from other tabs) | storage itself | n/a (reads storage) | n/a |
| Cart quantity ± | new number (rolls up or down) | write by line key on the current storage | number unchanged, alert | tap again |
| Cart "Xóa" | line shrinks away, the others close the gap, "Đã xóa …" bar | write | line stays, alert | "Hoàn tác" (6 s): same line, quantity, place |
| Saved "Bỏ lưu" | card shrinks away, the others close the gap, "Đã bỏ lưu …" bar | write | card stays, alert | "Hoàn tác": back at once, no refetch |
| Saved "Thêm tất cả vào giỏ" | "Đã thêm ✓" for 1.6 s when every painting was added; if some are no longer sold in the saved version they are skipped, the button reads "Đã thêm n/m" for 1.6 s and "Có tranh không còn bán ở phiên bản đã lưu." stays until the next action | all writes true | alert | no |

## Deliberately NOT optimistic

- Checkout, order submission: the confirmation appears only after the server's OK.
- Payment and bank transfer details: from the server; "Tôi đã chuyển khoản" stays a local note.
- Any price or total: cart, checkout, bottom bar show a skeleton while loading and "Chưa tải được giá" (with "Thử lại") on failure. The price stored in the cart is never printed as a price. Order cannot be sent until every line has a live price. Each opening of the cart or checkout asks the server again (own SWR key per mount), so prices from an earlier visit are never shown as current.
- After ordering: lines and total shown are the server's (`total_amount`, `items[].unit_price`). If the total differs from what was shown, the note "Tổng tiền đã cập nhật theo giá hiện tại của shop." shows; if the server sends no valid total, amounts are hidden ("Shop báo tổng tiền khi gọi xác nhận.").
- Cart notice "Giá đã thay đổi.": shown when the price stored at add time is below today's list price. It does not claim an offer ended, because that cannot be known.
- Order status and everything in admin.

## Motion (`src/app/globals.css`, `src/lib/motion*.ts`, `Roll`, `fly-to-cart`, `use-list-motion`)

Principles: the state is already stored when motion plays (storage write first, the UI reads storage); motion only decorates. Prices and totals never animate. Movement only inside `prefers-reduced-motion: no-preference` (JS checks `motionOk()`); under `reduce` everything swaps at once with the same final state. Only `scale` / `translate` (plus `opacity` on things that enter, leave or are decorative clones). Nothing runs on load or hydration. Tokens in `:root`: `--spring` (one small overshoot) and `--ease-out`.

- Press: `.dd-btn`, `.press` (+ `.press-wide` for wide buttons), `.dd-pcard`. Down 80 ms, release springs back 320 ms (0.97 / 0.92 / 0.97 / 0.985). A darker tint (`brightness(0.94)`) on press for everyone, also with reduced motion; not on disabled or `aria-disabled` buttons.
- Labels and numbers (`Roll`): the old text leaves and the new one arrives, 280 ms, up or down. Cart quantity, add-to-cart label, saved "add all" label, cart badge number. The first value after load does not roll.
- Add to cart (`flyToCart`): after the write returned true, a decorative copy of the visible gallery photo (no new download) lifts out, then flies to the visible cart icon (about 700 ms); the icon bumps once when it arrives. The badge count does not wait. During "Đã thêm" the button uses `aria-disabled` so keyboard focus stays.
- Heart: the outline is the fixed anchor, the fill grows inside it (380 ms save) or shrinks (240 ms un-save). Only after a successful toggle by the customer. The saved-count badge bumps like the cart badge.
- Remove / undo in lists (`useListMotion`, cart and saved): the removed item shrinks where it was (a ghost, 180 ms) while the others close the gap (FLIP, 340 ms); undo is the reverse. `capture()` runs just before the write, so changes from other tabs or quantity changes do not move anything. Focus goes to the remove button of the item now in that place (after undo, the restored item's). The sticky summary is never moved.
- Undo bar: rises 24 px with the spring, leaves in 160 ms (timeout and "Hoàn tác"); the undo runs at once.
- Badge bump 320 ms (only when the count changes after load).
- Home only (`.home-rise`): product cards rise 14 px while scrolling in (`animation-timeline: view()`, where supported).
- Smooth scrolling (carousel, product gallery, alert scroll-into-view, checkout field focus) uses instant scrolling under `reduce` (`motionOk()`).
- Under `prefers-reduced-motion: reduce` these old animations are turned off: `.lm-fade`, `.sheet-in`, `.mm-link`, `.mm-img`, bottom sheet, slider dots, category tile zoom. Spinners and skeletons stay.

## Reference patterns

| Interaction | References studied | What was taken |
| --- | --- | --- |
| Press | Airbnb 1382587954, Shop 1661625660 | quick sink, springy release; colour change as a second cue |
| Add to cart | Shop 1661625660, Shop 1266376332 | the item lifts out of the photo and travels to the cart icon, which reacts when it arrives |
| Labels and numbers | Family 1777756738, Threads 1645499024 | old and new text move together in one direction, from the same edge |
| Heart | Apple Music 1352194170, Threads 1645499024 | fixed outline, the fill grows inside with one small overshoot |
| Remove / undo | Honk 1380788889, Blinkit 1100277946 | the item shrinks in place while neighbours close the gap; undo is the reverse |
| Undo bar | Telegram 1412971450, Duolingo 1564132383 | rises into place with a soft settle, leaves quickly |

Source: github.com/21ar/open-ui (no licence). Only the movement idea was studied; no recording, image, code or brand asset is in this repo. Timings are ours, set by eye and tested in the browser.
