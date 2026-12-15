// Policy pages. Only wording the shop has already confirmed (taken from the FAQ and
// buying guide on the live site) is published.
//
// Hidden until the owner confirms wording. To restore one: add its blocks and set
// published: true. Links (footer, menu, index, sitemap) follow this flag.
//   - returns: period, conditions, who pays return shipping, engraved pieces
//   - terms: cancellation, liability, disputes
//   - delivery: what counts as "nearby", fee for far installation, transit damage
//   - payment: official bank account, deposit for engraved pieces, invoices

export interface PolicyBlock {
  title: string
  body: string
}

export interface Policy {
  id: 'giao-hang' | 'bao-hanh' | 'thanh-toan' | 'doi-tra' | 'dieu-khoan'
  title: string
  summary: string
  published: boolean
  blocks: PolicyBlock[]
}

export const POLICIES: Policy[] = [
  {
    id: 'giao-hang',
    title: 'Giao hàng và lắp đặt',
    summary: 'Miễn phí toàn quốc, 3–7 ngày.',
    published: true,
    blocks: [
      { title: 'Phí và thời gian', body: 'Giao hàng trong 3–7 ngày, miễn phí toàn quốc.' },
      { title: 'Nhận hàng', body: 'Bạn được kiểm tra hàng rồi mới thanh toán.' },
      { title: 'Lắp đặt', body: 'Shop hỗ trợ lắp đặt miễn phí nếu bạn ở gần và tiện chuyến giao hàng.' },
    ],
  },
  {
    id: 'bao-hanh',
    title: 'Bảo hành',
    summary: 'Khung gỗ 10 năm, nền đồng trọn đời.',
    published: true,
    blocks: [
      { title: 'Thời hạn bảo hành', body: 'Tấm nền đồng bảo hành trọn đời, khung gỗ bảo hành 10 năm.' },
      {
        title: 'Khi nhận hàng',
        body: 'Bạn được kiểm tra hàng rồi mới thanh toán. Nếu có vấn đề khi nhận hàng, nhắn Zalo hoặc gọi hotline 0912.015.596, shop sẽ hỗ trợ.',
      },
    ],
  },
  {
    id: 'thanh-toan',
    title: 'Thanh toán',
    summary: 'Thanh toán khi nhận hàng, chuyển khoản hoặc tại showroom.',
    published: true,
    blocks: [
      {
        title: 'Cách thanh toán',
        body: 'Bạn chọn một trong ba cách khi đặt hàng: thanh toán khi nhận hàng (sau khi kiểm tra hàng), chuyển khoản, hoặc thanh toán tại showroom làng Đại Bái. Không thu thêm phụ phí.',
      },
      { title: 'Thông tin chuyển khoản', body: 'Nếu chọn chuyển khoản, thông tin tài khoản hiện ngay sau khi đặt hàng; nội dung chuyển khoản là mã đơn hàng.' },
    ],
  },
  { id: 'doi-tra', title: 'Đổi trả', summary: '', published: false, blocks: [] },
  { id: 'dieu-khoan', title: 'Điều khoản mua hàng', summary: '', published: false, blocks: [] },
]

export const PUBLISHED_POLICIES = POLICIES.filter((p) => p.published && p.blocks.length > 0)

export const PRIVACY_LINK = { title: 'Chính sách bảo mật', href: '/chinh-sach-bao-mat' }

export const policyPath = (id: Policy['id']) => `/chinh-sach/${id}`

export const POLICY_LINKS = [
  ...PUBLISHED_POLICIES.map((p) => ({ title: p.title, href: policyPath(p.id) })),
  PRIVACY_LINK,
]
