// Admin page of the Messenger bot (/admin/bot): types and Vietnamese copy.

export interface BotSwitch {
  page_slug: string
  name: string
  enabled: boolean
  /** null = never changed since the switch exists. */
  changed_by: string | null
  changed_at: string | null
}

export interface BotSwitchLog {
  id: string
  entity_id: string
  actor: string
  created_at: string
  after?: { bot?: string }
}

export const BOT_COPY = {
  nav: 'Bot Messenger',
  title: 'Bot Messenger',
  subtitle: 'Bật hoặc tắt bot tự trả lời tin nhắn trên từng Trang Facebook',
  loading: 'Đang tải…',
  loadError: 'Không đọc được trạng thái bot. Trạng thái thật có thể khác lần xem trước.',
  retry: 'Thử lại',
  on: 'Đang bật',
  off: 'Đang tắt',
  onHint: 'Bot đang tự trả lời khách nhắn tin cho Trang này.',
  offHint: 'Bot không trả lời khách nào. Shop cần tự trả lời trong Hộp thư của Trang.',
  neverChanged: 'Chưa ai bật hay tắt.',
  turnOff: 'Tắt bot',
  turnOn: 'Bật bot',
  confirmOff: 'Tắt bot? Khách nhắn tin sẽ không được bot trả lời cho đến khi bật lại.',
  confirmOn: 'Bật bot? Bot trả lời các tin nhắn mới. Tin nhắn đến lúc bot tắt không được trả lời bù.',
  confirmOffYes: 'Tắt bot ngay',
  confirmOnYes: 'Bật bot ngay',
  cancel: 'Không',
  saving: 'Đang lưu…',
  savedOff: 'Đã tắt bot.',
  savedOn: 'Đã bật bot.',
  saveError: 'Chưa lưu được, trạng thái giữ nguyên như đang hiện. Thử lại sau ít phút.',
  notesTitle: 'Khi bot tắt',
  notes: [
    'Có hiệu lực từ tin nhắn tiếp theo. Câu bot đang soạn dở cũng không gửi.',
    'Bot không gắn hay gỡ nhãn. Khách đã được nhân viên trả lời lúc bot tắt thì sau khi bật lại bot vẫn để nhân viên lo, và gắn nhãn "No Auto Reply" khi khách nhắn tiếp.',
    'Lời chào tự động của Trang vẫn gửi như thường.',
  ],
  historyTitle: 'Các lần bật, tắt gần đây',
  historyEmpty: 'Chưa có lần nào.',
  historyError: 'Không tải được lịch sử.',
} as const

/** "Tắt bởi admin lúc 11:20 29/12/2026", or null when nobody has changed the switch. */
export function lastChange(s: BotSwitch): string | null {
  if (!s.changed_by || !s.changed_at) return null
  return `${s.enabled ? 'Bật' : 'Tắt'} bởi ${s.changed_by} lúc ${formatWhen(s.changed_at)}`
}

export function formatWhen(iso: string): string {
  const d = new Date(iso)
  if (Number.isNaN(d.getTime())) return iso
  const time = new Intl.DateTimeFormat('vi-VN', { hour: '2-digit', minute: '2-digit', timeZone: 'Asia/Ho_Chi_Minh' }).format(d)
  const day = new Intl.DateTimeFormat('vi-VN', { day: '2-digit', month: '2-digit', year: 'numeric', timeZone: 'Asia/Ho_Chi_Minh' }).format(d)
  return `${time} ${day}`
}
