# Instant feedback and light motion

Rule: the screen always shows what is really stored (cart and saved list live in `localStorage`, read through `useCart()` / `useSaved()` in `src/lib/use-stored.ts`). A write that fails never appears, so there is nothing to roll back. Prices, totals and order status come only from the shop's server.

## Instant surfaces

| Surface | Shows at once | Confirmed by | On failure | Undo |
| --- | --- | --- | --- | --- |
| Add to cart (product page) | "Đã thêm ✓" for 1.6 s, only while the same size/options are chosen (another choice shows the normal button and can be added at once) | the `localStorage` write returning true | no "Đã thêm"; alert "Chưa lưu được. Trình duyệt đang chặn lưu dữ liệu." (`StorageAlert`: scrolls itself to the middle of the screen on every failure) | no |
| Buy now | goes to /cart | same write | stays on page, same alert | no |
| Heart (product page) | filled heart + pop | the write | heart unchanged, same alert | tap again |
| Header / top bar badges | new count right after add/remove (also from other tabs) | storage itself | n/a (reads storage) | n/a |
| Cart quantity ± | new number (5px tick) | write by line key on the current storage | number unchanged, alert | tap again |
| Cart "Xóa" | line gone, "Đã xóa …" bar | write | line stays, alert | "Hoàn tác" (6 s): same line, quantity, place |
| Saved "Bỏ lưu" | card gone, "Đã bỏ lưu …" bar | write | card stays, alert | "Hoàn tác": back at once, no refetch |
| Saved "Thêm tất cả vào giỏ" | "Đã thêm ✓" for 1.6 s when every painting was added; if some are no longer sold in the saved version they are skipped, the button reads "Đã thêm n/m" for 1.6 s and "Có tranh không còn bán ở phiên bản đã lưu." stays until the next action | all writes true | alert | no |

## Deliberately NOT optimistic

- Checkout, order submission: the confirmation appears only after the server's OK.
- Payment and bank transfer details: from the server; "Tôi đã chuyển khoản" stays a local note.
- Any price or total: cart, checkout, bottom bar show a skeleton while loading and "Chưa tải được giá" (with "Thử lại") on failure. The price stored in the cart is never printed as a price. Order cannot be sent until every line has a live price. Each opening of the cart or checkout asks the server again (own SWR key per mount), so prices from an earlier visit are never shown as current.
- After ordering: lines and total shown are the server's (`total_amount`, `items[].unit_price`). If the total differs from what was shown, the note "Tổng tiền đã cập nhật theo giá hiện tại của shop." shows; if the server sends no valid total, amounts are hidden ("Shop báo tổng tiền khi gọi xác nhận.").
- Cart notice "Giá đã thay đổi.": shown when the price stored at add time is below today's list price. It does not claim an offer ended, because that cannot be known.
- Order status and everything in admin.

## Motion (CSS only, `src/app/globals.css`)

All inside `prefers-reduced-motion: no-preference`; only `scale` / `translate`; no opacity on server-rendered content; nothing on page load.

- Press: `.dd-btn`, `.press` icon buttons, `.dd-pcard` (0.97 / 0.985, 120 ms).
- Heart pop 260 ms (only when saving). Cart badge bump 220 ms (only when the count changes after load).
- Quantity tick 140 ms. Undo bar slide-in 180 ms.
- Home only (`.home-rise`): product cards rise 14 px while scrolling in (`animation-timeline: view()`, where supported).
- Smooth scrolling (carousel, product gallery, alert scroll-into-view, checkout field focus) uses instant scrolling under `reduce` (`src/lib/motion.ts`).
- Under `prefers-reduced-motion: reduce` these old animations are turned off: `.lm-fade`, `.sheet-in`, `.mm-link`, `.mm-img`, bottom sheet, slider dots, category tile zoom. Spinners and skeletons stay.
