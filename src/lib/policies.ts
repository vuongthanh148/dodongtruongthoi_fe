// Policy pages. Only wording the shop has already confirmed (taken from the FAQ and
// buying guide on the live site) is published.
//
// Hidden until the owner confirms wording. To restore one: add its blocks and set
// published: true. Links (footer, menu, index, sitemap) follow this flag.
//   - returns: period, conditions, who pays return shipping, engraved pieces
//   - terms: cancellation, liability, disputes
//   - delivery: what counts as "nearby", fee for far installation, transit damage
//   - payment: official bank account, invoices

import { DELIVERY_POLICY_SUMMARY, DELIVERY_TIME, INSTALL_FULL } from '@/lib/delivery'

export interface PolicyBlock {
  title: string
  body: string
}

export interface Policy {
  id: 'delivery' | 'warranty' | 'payment' | 'returns' | 'terms'
  title: string
  summary: string
  published: boolean
  blocks: PolicyBlock[]
}

export const POLICIES: Policy[] = [
  {
    id: 'delivery',
    title: 'Giao hàng và lắp đặt',
    summary: DELIVERY_POLICY_SUMMARY,
    published: true,
    blocks: [
      { title: 'Phí và thời gian', body: DELIVERY_TIME },
      { title: 'Kiểm tra hàng', body: 'Được kiểm tra hàng rồi mới thanh toán.' },
      { title: 'Lắp đặt', body: INSTALL_FULL },
    ],
  },
  {
    id: 'warranty',
    title: 'Bảo hành',
    summary: 'Khung gỗ 10 năm, nền đồng trọn đời.',
    published: true,
    blocks: [
      { title: 'Thời hạn', body: 'Tấm nền đồng bảo hành trọn đời, khung gỗ bảo hành 10 năm.' },
      { title: 'Hàng bị lỗi khi nhận', body: 'Gọi 0912.015.596 hoặc nhắn Zalo, shop hỗ trợ.' },
    ],
  },
  {
    id: 'payment',
    title: 'Thanh toán',
    summary: 'Khi nhận hàng, chuyển khoản hoặc tại showroom.',
    published: true,
    blocks: [
      {
        title: 'Phương thức',
        body: 'Khi nhận hàng (sau khi kiểm tra), chuyển khoản, hoặc tại showroom làng Đại Bái. Không thu thêm phí.',
      },
      { title: 'Chuyển khoản', body: 'Số tài khoản hiện ngay sau khi đặt hàng. Nội dung chuyển khoản là mã đơn.' },
    ],
  },
  { id: 'returns', title: 'Đổi trả', summary: '', published: false, blocks: [] },
  { id: 'terms', title: 'Điều khoản mua hàng', summary: '', published: false, blocks: [] },
]

export const PUBLISHED_POLICIES = POLICIES.filter((p) => p.published && p.blocks.length > 0)

export const PRIVACY_LINK = { title: 'Chính sách bảo mật', href: '/privacy-policy' }

// Card and chip on /policies (design name). The full text stays on /privacy-policy.
export const PRIVACY_CARD = { title: 'Bảo mật thông tin', summary: 'Thông tin bạn nhập khi đặt hàng.', href: PRIVACY_LINK.href }

export const policyPath = (id: Policy['id']) => `/policies/${id}`

export const POLICY_LINKS = [
  ...PUBLISHED_POLICIES.map((p) => ({ title: p.title, href: policyPath(p.id) })),
  PRIVACY_LINK,
]

/** Cards on /policies and chips on a policy page: the published policies, then the privacy page. */
export const POLICY_CARDS = [
  ...PUBLISHED_POLICIES.map((p) => ({ title: p.title, summary: p.summary, href: policyPath(p.id) })),
  PRIVACY_CARD,
]
