// TikTok lead sync admin page: types and Vietnamese copy.

export interface SyncJob {
  kind: string
  state: '' | 'running' | 'done' | 'failed'
  started_at?: string
  finished_at?: string
  error?: string
  library_found?: boolean
  libraries?: number
  leads_in_file?: number
  inserted?: number
  completed?: number
}

export interface SyncStatus {
  app_configured: boolean
  connected: boolean
  authorized_at?: string
  scope?: string
  library_id: string
  form_page_id: string
  subscribed: boolean
  telegram_enabled?: boolean
  subscription_id?: string
  subscription_error?: string
  subscription_checked_at?: string
  redirect_url: string
  job: SyncJob
}

export const TIKTOK_SYNC_COPY = {
  nav: 'Kết nối TikTok',
  title: 'Kết nối TikTok',
  subtitle: 'Cấp quyền cho TikTok, đăng ký nhận khách tự động và kiểm tra luồng khách về website.',
  loadError: 'Không tải được trạng thái. Kiểm tra mạng rồi thử lại.',
  refresh: 'Tải lại trạng thái',
  statusTitle: 'Trạng thái',
  actionsTitle: 'Thao tác',
  resultTitle: 'Kết quả thao tác gần nhất',
  noResult: 'Chưa có thao tác nào.',
  yes: 'Có',
  no: 'Chưa',
  rows: {
    app: 'Ứng dụng TikTok đã cấu hình',
    connected: 'Đã kết nối TikTok',
    authorizedAt: 'Kết nối lúc',
    subscribed: 'Đã đăng ký nhận khách tự động',
    subscriptionId: 'Mã đăng ký',
    subscriptionChecked: 'Kiểm tra đăng ký lần cuối',
    subscriptionError: 'Lỗi đăng ký',
    formId: 'Mã form',
    libraryId: 'Mã thư viện form',
    telegram: 'Thông báo Telegram',
    job: 'Tác vụ nền gần nhất',
    libraryFound: 'Thấy thư viện form',
    libraries: 'Số thư viện',
    leadsInFile: 'Số khách tìm thấy ở TikTok',
    inserted: 'Khách mới nhập vào website',
    completed: 'Khách được bổ sung thông tin',
    jobError: 'Lỗi tác vụ',
  },
  noError: 'Không có lỗi',
  telegramOn: 'Đã bật',
  telegramOff: 'Chưa bật (thiếu TELEGRAM_BOT_TOKEN / TELEGRAM_CHAT_ID trên máy chủ)',
  actions: {
    connect: {
      label: 'Kết nối TikTok',
      reconnectLabel: 'Kết nối lại',
      hint: 'Mở trang cấp quyền của TikTok. Quản trị Business Center bấm đồng ý, rồi quay lại trang này.',
      reconnectHint: 'Đã kết nối. Chỉ kết nối lại khi TikTok báo mất quyền hoặc đổi tài khoản.',
    },
    check: {
      label: 'Kiểm tra tải khách (chỉ đếm)',
      hint: 'Tải file khách của form và chỉ đếm số lượng. Không ghi gì vào website.',
    },
    subscribe: {
      label: 'Đăng ký nhận khách tự động',
      hint: 'Đăng ký nhận khách theo thư viện form và xác nhận lại với TikTok.',
    },
    health: {
      label: 'Kiểm tra đăng ký',
      hint: 'Hỏi TikTok xem đăng ký còn hiệu lực không.',
    },
    mockCreate: {
      label: 'Tạo khách thử',
      hint: 'TikTok tạo 1 khách thử cho form. Nhớ xóa sau khi thử.',
    },
    telegramTest: {
      label: 'Gửi tin thử Telegram',
      hint: 'Gửi 1 tin thử tới nhóm/chat đã cài để kiểm tra thông báo khách mới.',
    },
    mockDelete: {
      label: 'Xóa khách thử',
      hint: 'Xóa khách thử ở TikTok (khách thử trên website xóa ở trang Khách TikTok).',
    },
    importLeads: {
      label: 'Nhập khách từ TikTok',
      hint: 'Thêm vào website các khách có ở TikTok mà website chưa có, và bổ sung khách thiếu tên/SĐT.',
      warn: 'Khách đã bị xóa khỏi website sẽ được thêm lại. Chỉ dùng khi cần lấy khách cũ.',
      confirm: 'Xác nhận nhập',
      cancel: 'Hủy',
    },
  },
  working: 'Đang xử lý…',
  jobRunning: 'Đang chạy tác vụ nền, tự cập nhật…',
  jobKinds: {
    check: 'Kiểm tra tải khách',
    import: 'Nhập khách',
    fill: 'Bổ sung khách thiếu thông tin',
  } as Record<string, string>,
  jobStates: {
    running: 'đang chạy',
    done: 'xong',
    failed: 'lỗi',
  } as Record<string, string>,
}
