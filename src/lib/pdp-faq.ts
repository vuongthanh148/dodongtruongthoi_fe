import { INSTALL_FAQ_A, INSTALL_FAQ_Q } from '@/lib/delivery'
import { BUY_FAQ } from '@/lib/faq-common'
import { SHOW_ENGRAVE } from '@/lib/features'

// "Hỏi đáp" on the product page. Answers copied from the approved design.
export type PdpFaqKey = 'grades' | 'installation' | 'customSize' | 'realCopper' | 'care'

export interface FaqItem {
  q: string
  a: string
}

const PDP_FAQ: Record<PdpFaqKey, FaqItem> = {
  grades: {
    q: 'Hàng thường và hàng chạm kĩ khác nhau thế nào?',
    a: 'Cả hai đều chạm tay. Hàng chạm kĩ tỉa thêm từng tán lá, viên ngói, nét sâu và mịn hơn nên giá cao hơn.',
  },
  installation: { q: INSTALL_FAQ_Q, a: INSTALL_FAQ_A },
  customSize: {
    q: 'Có làm kích thước riêng không?',
    a: 'Gửi kích thước cho shop. Shop kiểm tra có làm được không rồi báo giá.',
  },
  realCopper: {
    q: 'Tranh có phải đồng thật không?',
    a: 'Tranh làm từ đồng, thủ công tại làng nghề Đại Bái.',
  },
  care: {
    q: 'Bảo quản tranh thế nào?',
    a: 'Treo nơi khô ráo, lau bằng khăn mềm, tránh hoá chất mạnh.',
  },
}

const ORDER: PdpFaqKey[] = ['grades', 'installation', 'customSize', 'realCopper', 'care']

/** The five questions; the first one only when the product has the grade option. */
export function pdpFaq(hasGrade: boolean): FaqItem[] {
  return ORDER.filter((key) => key !== 'grades' || hasGrade).map((key) => PDP_FAQ[key])
}

/** Every question on the page, once each (the same question in two lists is kept the first time). */
export function uniqueFaq(...lists: FaqItem[][]): FaqItem[] {
  const seen = new Set<string>()
  const out: FaqItem[] = []
  for (const item of lists.flat()) {
    if (seen.has(item.q)) continue
    seen.add(item.q)
    out.push(item)
  }
  return out
}

// Questions that only the /faq page asks (the product page keeps its five). Answers copied from the approved design.
const SITE_FAQ = {
  problem: {
    q: 'Hàng bị lỗi khi nhận thì sao?',
    a: 'Xem kỹ trước khi thanh toán. Có vấn đề thì gọi 0912.015.596 hoặc nhắn Zalo, shop hỗ trợ.',
  },
  engraving: { q: 'Có khắc tên, khắc logo được không?', a: 'Được. Nhắn Zalo nội dung cần khắc trước khi xưởng làm.' },
} satisfies Record<string, FaqItem>

/** Every question on /faq (FAQ_ALL in the design), in order. Engraving only while SHOW_ENGRAVE is on. */
export function siteFaq(): FaqItem[] {
  return [
    ...BUY_FAQ, // delivery, installation, payment, warranty
    SITE_FAQ.problem,
    PDP_FAQ.grades,
    PDP_FAQ.customSize,
    PDP_FAQ.realCopper,
    PDP_FAQ.care,
    ...(SHOW_ENGRAVE ? [SITE_FAQ.engraving] : []),
  ]
}
