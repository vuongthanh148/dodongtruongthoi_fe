// TikTok leads admin page: types, Vietnamese copy and small helpers.
// Kept in its own file (not ADMIN_COPY) so the page is self-contained.

export type LeadStatus = 'new' | 'consulted' | 'ordered' | 'declined'

export interface TikTokLead {
  id: string
  form_page_id: string
  source: string
  name: string
  phone: string
  size_answer: string
  /** City answered on the form (the profile form asks phone + city). */
  city?: string
  status: LeadStatus
  note: string
  status_changed_at: string | null
  lead_created_at: string | null
  received_at: string
  /** No name and no phone: a ping or an unknown delivery shape. */
  unreadable: boolean
}

export interface TikTokLeadDetail extends TikTokLead {
  tiktok_lead_id?: string
  raw_payload?: unknown
}

export const LEAD_STATUSES: LeadStatus[] = ['new', 'consulted', 'ordered', 'declined']

export const TIKTOK_LEADS_COPY = {
  nav: 'Khách TikTok',
  title: 'Khách TikTok',
  subtitle: 'Khách điền form TikTok — gọi hoặc nhắn Zalo rồi cập nhật trạng thái.',
  status: {
    new: 'Chưa tư vấn',
    consulted: 'Đã tư vấn',
    ordered: 'Đã đặt',
    declined: 'Từ chối',
  } satisfies Record<LeadStatus, string>,
  tabAll: 'Tất cả',
  searchPlaceholder: 'Tìm theo tên hoặc số điện thoại',
  allSizes: 'Kích cỡ',
  allSources: 'Nguồn',
  range: { all: 'Thời gian', today: 'Hôm nay', week: '7 ngày qua' },
  // INSTANT_FORM = delivered by TikTok's webhook; DOWNLOAD = imported from TikTok's lead file.
  source: { INSTANT_FORM: 'Tự động', DOWNLOAD: 'Tải về', DIRECT_MESSAGE: 'Tin nhắn' } as Record<
    string,
    string
  >,
  sourceTag: { INSTANT_FORM: 'Tự động', DOWNLOAD: 'Tải về', DIRECT_MESSAGE: 'Tin nhắn' } as Record<
    string,
    string
  >,
  noName: 'Chưa có tên',
  noCity: '—',
  noSize: 'Chưa chọn',
  unreadableName: 'Không đọc được thông tin',
  unreadableBody:
    'Dữ liệu từ TikTok không có tên hoặc số điện thoại. Mở dữ liệu gốc để xem nội dung.',
  empty: 'Chưa có khách từ TikTok',
  emptyBody:
    'Khách điền form trên TikTok sẽ hiện ở đây sau khi TikTok duyệt form và bật nhận khách tự động ở trang Kết nối TikTok.',
  noMatch: 'Không có khách phù hợp',
  noMatchBody: 'Thử đổi bộ lọc hoặc từ khóa tìm kiếm.',
  loadError: 'Không tải được danh sách khách',
  loadErrorBody: 'Kiểm tra kết nối mạng rồi thử lại. Khách mới vẫn được lưu trên máy chủ.',
  retry: 'Thử lại',
  call: 'Gọi',
  zalo: 'Nhắn Zalo',
  more: 'Xem thêm',
  collapse: 'Thu gọn',
  addNote: 'Thêm ghi chú',
  editNote: 'Sửa ghi chú',
  notePlaceholder: 'Ghi chú (ví dụ: gọi lại sau 18h)',
  save: 'Lưu',
  cancel: 'Hủy',
  remove: 'Xóa',
  removeAsk: 'Xóa vĩnh viễn khách này? Không khôi phục được.',
  removeConfirm: 'Xác nhận xóa',
  details: 'Chi tiết',
  detailsHide: 'Thu gọn',
  detailNote: 'Ghi chú đầy đủ',
  detailNoNote: 'Chưa có ghi chú',
  detailTimes: 'Thời điểm',
  detailSentByTikTok: 'Khách điền form (giờ TikTok ghi nhận)',
  detailReceived: 'Nhập vào website',
  importedAt: (when: string) => `Nhập lúc ${when}`,
  detailStatusChanged: 'Đổi trạng thái',
  detailRaw: 'Dữ liệu gốc từ TikTok',
  removeLead: 'Xóa khách này',
  waiting: (days: number) => `Chờ ${days} ngày`,
  rawLoading: 'Đang tải…',
  rawError: 'Không tải được dữ liệu gốc.',
  statusChanged: 'Đã cập nhật trạng thái',
  noteSaved: 'Đã lưu ghi chú',
  removed: 'Đã xóa khách',
  updateError: 'Không cập nhật được. Thử lại sau.',
  removeError: 'Không xóa được. Thử lại sau.',
  showing: (from: number, to: number, total: number) => `Hiển thị ${from}–${to} / ${total}`,
  prev: 'Trước',
  next: 'Sau',
  colTime: 'Thời gian',
  colCustomer: 'Tên',
  colCity: 'Thành phố',
  colSize: 'Kích cỡ',
  colContact: 'SĐT',
  colStatus: 'Trạng thái',
  colNote: 'Ghi chú',
  phoneCopied: 'Đã sao chép số điện thoại',
  phoneCopyError: 'Không sao chép được',
  phoneCopyHint: 'Bấm để sao chép số',
  copyLabel: 'Sao chép',
  copiedLabel: 'Đã chép',
} as const

// Zalo's open-chat-by-phone link needs international format (84…, no leading 0).
export function zaloHref(phone: string): string {
  const digits = phone.replace(/\D/g, '')
  const intl = digits.startsWith('0') ? `84${digits.slice(1)}` : digits
  return `https://zalo.me/${intl}`
}

export function formatDateTime(value: string): string {
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return value
  return date.toLocaleString('vi-VN', { dateStyle: 'short', timeStyle: 'short' })
}

export function timeAgo(value: string, now: number): string | null {
  const then = new Date(value).getTime()
  if (Number.isNaN(then) || now === 0) return null
  const mins = Math.floor((now - then) / 60000)
  if (mins < 1) return 'vừa xong'
  if (mins < 60) return `${mins} phút trước`
  const hours = Math.floor(mins / 60)
  if (hours < 24) return `${hours} giờ trước`
  const days = Math.floor(hours / 24)
  if (days === 1) return 'hôm qua'
  return `${days} ngày trước`
}

export function sourceLabel(source: string): string {
  return TIKTOK_LEADS_COPY.source[source] ?? (source || '—')
}

export function formatDateTimeFull(value: string): string {
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return value
  return date.toLocaleString('vi-VN', { dateStyle: 'short', timeStyle: 'medium' })
}

export function sourceTag(source: string): string {
  return TIKTOK_LEADS_COPY.sourceTag[source] ?? source
}

/**
 * When the customer filled the form: TikTok's own time when we have it, else
 * when we received it. An imported lead is stored later than it was created.
 */
export function leadTime(lead: Pick<TikTokLead, 'lead_created_at' | 'received_at'>): string {
  return lead.lead_created_at || lead.received_at
}

/** True when the lead was stored well after the customer filled the form (an import). */
export function wasImportedLater(lead: Pick<TikTokLead, 'lead_created_at' | 'received_at'>): boolean {
  if (!lead.lead_created_at) return false
  const gap = new Date(lead.received_at).getTime() - new Date(lead.lead_created_at).getTime()
  return gap > 10 * 60000
}

/** Whole days an untouched lead has waited past its first 24 hours, else 0. */
export function waitingDays(
  lead: Pick<TikTokLead, 'status' | 'lead_created_at' | 'received_at'>,
  now: number
): number {
  if (lead.status !== 'new' || now === 0) return 0
  const since = new Date(leadTime(lead)).getTime()
  if (Number.isNaN(since)) return 0
  return Math.floor((now - since) / 86400000)
}

/** The "Cần tư vấn thêm" answer means the customer wants advice, so it stands out. */
export function needsAdvice(sizeAnswer: string): boolean {
  return /tư vấn thêm/i.test(sizeAnswer)
}
