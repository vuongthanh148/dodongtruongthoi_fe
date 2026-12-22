// Delivery address sent with an order. Pure (no imports) so `node --test` can run it.
// Showroom pickup hides the address field, but the backend still requires one: the shop owner approved
// sending the showroom's own address for that method.

export type PaymentMethod = 'cod' | 'transfer' | 'showroom'

export const SHOWROOM_ADDRESS = 'Làng Đại Bái, Gia Bình, Bắc Ninh'

/** Address field is asked (and validated) for every method except showroom pickup. */
export function needsAddress(method: PaymentMethod): boolean {
  return method !== 'showroom'
}

/** Address to send to the API: the fixed showroom address for pickup, otherwise what the customer typed. */
export function orderAddress(method: PaymentMethod, typed: string): string {
  return needsAddress(method) ? typed : SHOWROOM_ADDRESS
}
