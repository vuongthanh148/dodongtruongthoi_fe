import { DELIVERY_TIME, INSTALL_FAQ_A, INSTALL_FAQ_Q } from '@/lib/delivery'
import type { FaqItem } from '@/lib/pdp-faq'

// "Hỏi đáp" under the listing: the four buying questions, copied from the approved design (FAQ_BUY).
// The installation answer is the one already in delivery.ts, so it is not written twice.
export const BUY_FAQ: FaqItem[] = [
  { q: 'Giao hàng mất bao lâu?', a: `${DELIVERY_TIME} Được kiểm tra hàng rồi mới thanh toán.` },
  { q: INSTALL_FAQ_Q, a: INSTALL_FAQ_A },
  {
    q: 'Thanh toán thế nào?',
    a: 'Chọn một trong ba cách: thanh toán khi nhận hàng, chuyển khoản, hoặc tại showroom. Không thu thêm phí.',
  },
  { q: 'Sản phẩm có bảo hành không?', a: 'Có. Tấm nền đồng bảo hành trọn đời, khung gỗ bảo hành 10 năm.' },
]
