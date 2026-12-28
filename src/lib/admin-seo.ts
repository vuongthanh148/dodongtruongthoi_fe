// SEO dashboard (/admin/seo): the API's answer, number formats and Vietnamese copy for staff.

export type SeoDays = 7 | 28
export type SeoSource = 'search' | 'visits'
export type SeoState = 'ok' | 'waiting' | 'no_key' | 'bad_key' | 'no_access' | 'api_off' | 'quota' | 'error'

/** The API leaves out zeros. */
export interface SeoMetrics {
  clicks?: number
  impressions?: number
  position?: number
  users?: number
  sessions?: number
  views?: number
}

export interface SeoRow extends SeoMetrics {
  name: string
}

export interface SeoDay extends SeoMetrics {
  date: string
}

export interface SeoIndexing {
  total: number
  checked: number
  indexed: number
  not_indexed: { url: string; reason: string }[] | null
  denied?: boolean
}

export interface SeoSitemap {
  submitted: boolean
  pending: boolean
  errors: number
  warnings: number
  last_read?: string
}

export interface SeoSection {
  state: SeoState
  running: boolean
  updated_at?: string
  range?: { from: string; to: string; queries?: SeoRow[]; pages?: SeoRow[]; channels?: SeoRow[] }
  total?: SeoMetrics
  previous?: SeoMetrics
  days?: SeoDay[]
  sitemap?: SeoSitemap
  indexing?: SeoIndexing
}

export interface SeoView {
  account: string
  site: string
  property_id: string
  next_check_at?: string
  search: SeoSection
  visits: SeoSection
}

// ---- Metrics ---------------------------------------------------------------

export type SeoMetricId = 'clicks' | 'impressions' | 'ctr' | 'position' | 'users' | 'sessions' | 'views'

export interface SeoMetric {
  id: SeoMetricId
  label: string
  /** Column title in the daily table. */
  short: string
  hint: string
  /** null = no value (nothing was shown on Google, so there is no rate or position). */
  value: (m: SeoMetrics) => number | null
  format: (n: number) => string
  /** Position: 1 is the top of Google, so smaller is better and the chart is upside down. */
  lowerIsBetter?: boolean
}

const whole = new Intl.NumberFormat('vi-VN', { maximumFractionDigits: 0 })
const oneDecimal = new Intl.NumberFormat('vi-VN', { minimumFractionDigits: 1, maximumFractionDigits: 1 })

export const formatWhole = (n: number) => whole.format(n)
export const formatPosition = (n: number) => oneDecimal.format(n)
const formatPercent = (n: number) => `${oneDecimal.format(n)}%`

const count = (key: 'clicks' | 'impressions' | 'users' | 'sessions' | 'views') => (m: SeoMetrics) => m[key] ?? 0

export const SEARCH_METRICS: SeoMetric[] = [
  { id: 'clicks', label: 'Lượt bấm', short: 'Bấm', hint: 'Khách bấm vào web từ Google', value: count('clicks'), format: formatWhole },
  { id: 'impressions', label: 'Lượt hiện', short: 'Hiện', hint: 'Số lần web hiện trên Google', value: count('impressions'), format: formatWhole },
  {
    id: 'ctr',
    label: 'Tỷ lệ bấm',
    short: 'Tỷ lệ',
    hint: 'Trong 100 lần hiện có mấy lần bấm',
    value: (m) => (m.impressions ? ((m.clicks ?? 0) / m.impressions) * 100 : null),
    format: formatPercent,
  },
  {
    id: 'position',
    label: 'Vị trí trung bình',
    short: 'Vị trí',
    hint: 'Số càng nhỏ càng tốt, 1 là đầu trang',
    value: (m) => (m.impressions ? (m.position ?? null) : null),
    format: formatPosition,
    lowerIsBetter: true,
  },
]

export const VISIT_METRICS: SeoMetric[] = [
  { id: 'users', label: 'Người dùng', short: 'Người', hint: 'Số người đã vào web', value: count('users'), format: formatWhole },
  { id: 'sessions', label: 'Lượt truy cập', short: 'Truy cập', hint: 'Một người có thể vào nhiều lần', value: count('sessions'), format: formatWhole },
  { id: 'views', label: 'Lượt xem trang', short: 'Lượt xem', hint: 'Tính cả nhân viên mở trang quản trị', value: count('views'), format: formatWhole },
]

/** Change against the period before, in words: the arrow and colour are never the only signal. */
export function seoChange(metric: SeoMetric, now?: SeoMetrics, before?: SeoMetrics): { text: string; tone: 'up' | 'down' | 'same' } | null {
  if (!now || !before) return null
  const a = metric.value(now)
  const b = metric.value(before)
  if (a === null || b === null) return null
  const [nowText, beforeText] = [metric.format(a), metric.format(b)]
  if (nowText === beforeText) return { text: `Bằng kỳ trước (${beforeText})`, tone: 'same' }
  const better = metric.lowerIsBetter ? a < b : a > b
  const word = metric.lowerIsBetter ? (better ? '▲ Tốt hơn' : '▼ Kém hơn') : better ? '▲ Tăng' : '▼ Giảm'
  return { text: `${word}, kỳ trước ${beforeText}`, tone: better ? 'up' : 'down' }
}

/** Round top of the chart scale, so the grid lines have readable numbers. */
export function niceTop(max: number): number {
  if (max <= 4) return 4
  const step = 10 ** Math.floor(Math.log10(max))
  return ([1, 2, 4, 5, 8, 10].find((k) => k * step >= max) ?? 10) * step
}

// ---- Names -----------------------------------------------------------------

const CHANNELS: Record<string, string> = {
  'Organic Search': 'Tìm trên Google, Bing',
  Direct: 'Vào thẳng web',
  'Organic Social': 'Mạng xã hội',
  'Paid Social': 'Quảng cáo mạng xã hội',
  'Paid Search': 'Quảng cáo tìm kiếm',
  Referral: 'Bấm từ web khác',
  'Organic Video': 'Video',
  'Paid Video': 'Quảng cáo video',
  'Organic Shopping': 'Google Mua sắm',
  'Paid Shopping': 'Quảng cáo mua sắm',
  'Cross-network': 'Quảng cáo Google nhiều nơi',
  Display: 'Quảng cáo hình ảnh',
  'Paid Other': 'Quảng cáo khác',
  Email: 'Email',
  SMS: 'Tin nhắn SMS',
  'AI Assistant': 'Trợ lý AI',
  Unassigned: 'Chưa rõ nguồn',
}

export const channelName = (name: string) => CHANNELS[name] ?? name

/** "https://www.dodong.store/products/x" or "/products/x" → "/products/x"; the home page by name. */
export function pageName(name: string): string {
  const path = name.replace(/^https?:\/\/[^/]+/, '') || '/'
  if (path === '/') return 'Trang chủ'
  try {
    return decodeURI(path)
  } catch {
    return path
  }
}

/** "2026-12-25" → "25/12". */
export const shortDate = (iso: string) => `${iso.slice(8, 10)}/${iso.slice(5, 7)}`

const clock = new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Ho_Chi_Minh', hour: '2-digit', minute: '2-digit', day: '2-digit', month: '2-digit', hour12: false })

/** An instant, in Vietnam time: { time: "06:00", date: "28/12" }. */
export function vnClock(iso: string): { time: string; date: string } {
  const part = Object.fromEntries(clock.formatToParts(new Date(iso)).map((p) => [p.type, p.value]))
  return { time: `${part.hour}:${part.minute}`, date: `${part.day}/${part.month}` }
}

export function sitemapStatus(s: SeoSitemap): { label: string; tone: 'ok' | 'warn' } {
  if (!s.submitted) return { label: 'Chưa gửi cho Google', tone: 'warn' }
  if (s.errors > 0) return { label: `Có ${formatWhole(s.errors)} lỗi`, tone: 'warn' }
  if (s.pending) return { label: 'Đang chờ Google đọc', tone: 'warn' }
  return { label: 'Tốt', tone: 'ok' }
}

// ---- Copy ------------------------------------------------------------------

export const SEO_COPY = {
  nav: 'SEO và lượt truy cập',
  title: 'SEO và lượt truy cập',
  subtitle: 'Khách tìm thấy web trên Google ra sao và vào web xem gì. Số liệu cập nhật mỗi ngày một lần, khoảng 6 giờ sáng.',
  loadError: 'Không tải được số liệu. Kiểm tra mạng rồi thử lại.',
  retry: 'Thử lại',
  recheck: 'Kiểm tra lại',
  checking: 'Đang hỏi Google…',
  recheckFailed: 'Chưa kiểm tra được. Chờ vài phút rồi bấm lại.',
  noNumbers: 'Đã có quyền. Google chưa có số liệu cho những ngày này.',
  noRows: 'Chưa có số liệu.',
  more: 'Xem thêm',
  less: 'Thu gọn',
}

export const SEO_SECTIONS: Record<SeoSource, { title: string; product: string; note: string }> = {
  search: { title: 'Google tìm kiếm', product: 'Search Console', note: 'Google trả số chậm 2–3 ngày.' },
  visits: { title: 'Khách vào web', product: 'Google Analytics', note: 'Tính đến hết hôm qua.' },
}

export interface SeoGuide {
  title: string
  body?: string
  steps: string[]
  /** Text to copy (the service account address). */
  copy?: string
  link?: { href: string; label: string }
}

const GOOGLE_API: Record<SeoSource, { name: string; id: string }> = {
  search: { name: 'Google Search Console API', id: 'searchconsole.googleapis.com' },
  visits: { name: 'Google Analytics Data API', id: 'analyticsdata.googleapis.com' },
}

/** What is wrong and exactly what the owner has to press. null when all is well. */
export function seoGuide(source: SeoSource, view: Pick<SeoView, 'account' | 'site' | 'property_id'>, state: SeoState): SeoGuide | null {
  switch (state) {
    case 'ok':
      return null
    case 'waiting':
      return { title: 'Chưa đọc số liệu lần nào', body: 'Khóa Google đã cài. Bấm “Kiểm tra lại” để lấy số liệu ngay.', steps: [] }
    case 'bad_key':
      return { title: 'Khóa Google không dùng được', body: 'Khóa đã bị xóa hoặc cài sai. Chủ shop cần tạo khóa mới và cài lại trên máy chủ.', steps: [] }
    case 'quota':
      return { title: 'Google tạm ngừng trả số liệu', body: 'Hôm nay đã hỏi quá số lần cho phép. Web sẽ tự lấy lại vào sáng mai.', steps: [] }
    case 'error':
      return { title: 'Lần lấy số liệu gần nhất bị lỗi', body: 'Web sẽ tự thử lại sau khoảng 3 giờ.', steps: [] }
    case 'api_off': {
      const api = GOOGLE_API[source]
      return {
        title: `Chưa bật ${api.name}`,
        steps: ['Mở Google Cloud bằng nút dưới đây, chọn dự án dodong-seo.', 'Bấm Bật (Enable).', 'Chờ vài phút rồi bấm “Kiểm tra lại”.'],
        link: { href: `https://console.cloud.google.com/apis/library/${api.id}?project=dodong-seo`, label: 'Mở Google Cloud' },
      }
    }
  }
  // no_key: whether access was given is not known yet, so the title does not claim it is missing.
  const verb = state === 'no_key' ? 'Cấp quyền xem' : 'Chưa có quyền xem'
  if (source === 'search') {
    return {
      title: `${verb} Search Console`,
      steps: [
        `Mở Search Console, chọn ${view.site.replace('sc-domain:', '')} (${view.site}).`,
        'Bấm Cài đặt → Người dùng và quyền → Thêm người dùng.',
        'Dán email bên dưới, chọn quyền Bị hạn chế (Restricted), bấm Thêm.',
      ],
      copy: view.account,
      link: { href: `https://search.google.com/search-console/users?resource_id=${encodeURIComponent(view.site)}`, label: 'Mở Search Console' },
    }
  }
  return {
    title: `${verb} Google Analytics`,
    steps: [
      `Mở Google Analytics, chọn tài sản số ${view.property_id}.`,
      'Bấm Quản trị → Quản lý quyền truy cập vào tài sản → dấu + → Thêm người dùng.',
      'Dán email bên dưới, chọn vai trò Người xem (Viewer), bấm Thêm.',
    ],
    copy: view.account,
    link: { href: 'https://analytics.google.com/', label: 'Mở Google Analytics' },
  }
}

export const SEO_KEY_GUIDE: SeoGuide = {
  title: 'Chưa nối với Google',
  body: 'Trang này cần ba việc, chủ shop làm một lần: cấp hai quyền xem bên dưới, rồi cài khóa Google lên máy chủ. Khóa là tệp bí mật: không gửi qua Zalo, email hay chat.',
  steps: [],
}
