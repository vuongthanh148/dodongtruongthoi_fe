// Storefront feature flags.
// SHOW_ENGRAVE: false hides every UI mention of khắc tên / khắc logo (the shop is not taking engraving orders for now).
// The engraving copy stays in the code: set this to true to restore all of it.
export const SHOW_ENGRAVE = false

// SHOW_SAVED_SYNC: the "lưu theo số điện thoại" form on /saved. Its OTP endpoints (lib/saved-sync.ts) do not exist in the
// backend yet, so the form would promise a code that never comes. Set to true once they are live.
export const SHOW_SAVED_SYNC = false
