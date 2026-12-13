// Facts and price table for the "Tranh đồng Cội Nguồn Quê Hương" page, for people, Google and AI answers.
// Source: the shop's current price list and product facts as confirmed by Thành (the same data the
// Messenger bot uses: dodongtruongthoi_bot/pages/gia-linh). Prices are in million VND.
// Update both together; the page shows the "updated" date below.

export const COI_NGUON_UPDATED = '2026-12-08'
export const COI_NGUON_UPDATED_VI = '08/12/2026'

export const COI_NGUON_SIZES = ['90x170', '127x237', '155x255'] as const
export const COI_NGUON_SIZE_NOTES: Record<(typeof COI_NGUON_SIZES)[number], string> = {
  '90x170': '90 x 170 cm',
  '127x237': '1m27 x 2m37 (bức trong quảng cáo)',
  '155x255': '1m55 x 2m55',
}

export interface CoiNguonRow {
  frame: string
  tier: string
  copper: string
  prices: Record<(typeof COI_NGUON_SIZES)[number], number>
}

const r = (frame: string, tier: string, copper: string, a: number, b: number, c: number): CoiNguonRow => ({
  frame,
  tier,
  copper,
  prices: { '90x170': a, '127x237': b, '155x255': c },
})

export const COI_NGUON_PRICES: CoiNguonRow[] = [
  r('Gỗ sồi', 'Thường', 'Đồng vàng', 5, 7, 13.5),
  r('Gỗ sồi', 'Thường', 'Đồng đỏ', 6, 9, 15),
  r('Gỗ sồi', 'Chạm kĩ hơn', 'Đồng vàng', 5.5, 9.5, 14.5),
  r('Gỗ sồi', 'Chạm kĩ hơn', 'Đồng đỏ', 6.5, 10.5, 16),
  r('Hương đá hoặc lim', 'Thường', 'Đồng vàng', 7, 10, 16),
  r('Hương đá hoặc lim', 'Thường', 'Đồng đỏ', 8, 11, 17),
  r('Hương đá hoặc lim', 'Chạm kĩ hơn', 'Đồng vàng', 8.5, 12.8, 18),
  r('Hương đá hoặc lim', 'Chạm kĩ hơn', 'Đồng đỏ', 9.3, 14, 19.5),
]

export const COI_NGUON_LOW_VND = 5_000_000
export const COI_NGUON_HIGH_VND = 19_500_000

export function formatMillion(n: number): string {
  return `${String(n).replace('.', ',')} triệu`
}

export const COI_NGUON_FACTS: { label: string; value: string }[] = [
  { label: 'Sản phẩm', value: 'Tranh đồng Cội Nguồn Quê Hương, chế tác thủ công tại làng nghề Đại Bái (Gia Bình, Bắc Ninh)' },
  { label: 'Ba cỡ chuẩn', value: '90x170, 127x237 (1m27 x 2m37) và 155x255 (1m55 x 2m55); kích thước như nhau cho mọi khung và loại đồng' },
  { label: 'Khung', value: 'Gỗ sồi (dày 3,5cm), hương đá, lim. Hương đá và lim là hai loại khung riêng, giá ngang nhau' },
  { label: 'Loại đồng', value: 'Đồng vàng hoặc đồng đỏ' },
  { label: 'Độ nét chạm', value: 'Hàng thường và hàng chạm kĩ hơn (nét chạm sắc nét hơn)' },
  { label: 'Độ dày tấm đồng', value: '6–7 zem (khoảng 0,6–0,7mm)' },
  { label: 'Bảo hành', value: 'Tấm nền đồng bảo hành trọn đời, khung gỗ bảo hành 10 năm' },
  { label: 'Giao hàng', value: 'Miễn phí giao hàng toàn quốc, thời gian giao 3–7 ngày; khách được kiểm tra hàng rồi mới thanh toán' },
  { label: 'Cỡ riêng', value: 'Tường nhà cần kích thước khác thì gửi kích thước cho shop, nhân viên sẽ kiểm tra giá và khả năng làm' },
  { label: 'Giá', value: 'Giá niêm yết như bảng dưới, không giảm giá' },
  { label: 'Các mẫu khác', value: 'Công, Mã Đáo Thành Công, Thuận Buồm Xuôi Gió, Bữa Tiệc Ly, Vinh Quy Bái Tổ chỉ có một hạng, giá bằng hàng chạm kĩ hơn của Cội Nguồn (cùng cỡ, khung và loại đồng)' },
]

export const COI_NGUON_FAQ: { q: string; a: string }[] = [
  {
    q: 'Tranh đồng Cội Nguồn Quê Hương giá bao nhiêu?',
    a: `Giá từ ${formatMillion(5)} (cỡ 90x170, khung gỗ sồi, đồng vàng) đến ${formatMillion(19.5)} (cỡ 155x255, khung hương đá hoặc lim, đồng đỏ, hàng chạm kĩ hơn). Bức cỡ 127x237 khung gỗ sồi đồng vàng hàng thường giá ${formatMillion(7)}. Bảng giá đầy đủ cập nhật ngày ${COI_NGUON_UPDATED_VI}.`,
  },
  {
    q: 'Tranh đồng Cội Nguồn có những kích thước nào?',
    a: 'Ba cỡ chuẩn: 90x170, 127x237 (1m27 x 2m37) và 155x255 (1m55 x 2m55). Cần kích thước riêng theo tường nhà thì gửi kích thước cho shop, nhân viên sẽ kiểm tra giá và khả năng làm.',
  },
  {
    q: 'Tranh đồng Cội Nguồn có bảo hành không?',
    a: 'Có. Tấm nền đồng bảo hành trọn đời, khung gỗ bảo hành 10 năm.',
  },
  {
    q: 'Mua tranh đồng có được miễn phí giao hàng không?',
    a: 'Có. Shop miễn phí giao hàng toàn quốc và khách được kiểm tra hàng rồi mới thanh toán.',
  },
  {
    q: 'Các mẫu tranh đồng khác (Công, Mã Đáo Thành Công, Thuận Buồm Xuôi Gió, Bữa Tiệc Ly, Vinh Quy Bái Tổ) giá bao nhiêu?',
    a: `Năm mẫu này chỉ có một hạng, giá bằng hàng chạm kĩ hơn của Cội Nguồn cùng cỡ, khung và loại đồng. Với khung gỗ sồi, đồng vàng: ${formatMillion(5.5)} (90x170), ${formatMillion(9.5)} (127x237), ${formatMillion(14.5)} (155x255). Các khung và loại đồng khác theo dòng "Chạm kĩ hơn" trong bảng giá.`,
  },
  {
    q: 'Giao tranh đồng mất bao lâu?',
    a: 'Thời gian giao hàng từ 3–7 ngày, miễn phí giao hàng toàn quốc, khách được kiểm tra hàng rồi mới thanh toán.',
  },
  {
    q: 'Khung hương đá và khung lim khác gì khung gỗ sồi?',
    a: 'Khung gỗ sồi dày 3,5cm là khung của bức trong quảng cáo. Hương đá và lim là hai loại khung riêng, giá ngang nhau và cao hơn khung sồi cùng cỡ. Xem bảng giá để so sánh.',
  },
  {
    q: 'Tranh đồng Cội Nguồn làm ở đâu?',
    a: 'Tranh được chế tác thủ công tại làng nghề đúc đồng Đại Bái, Gia Bình, Bắc Ninh.',
  },
]
