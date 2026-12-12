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
    app: 'Ứng dụng TikTok đã cấu hình (app_configured)',
    connected: 'Đã kết nối TikTok (connected)',
    authorizedAt: 'Kết nối lúc',
    subscribed: 'Đã đăng ký nhận khách tự động (subscribed)',
    subscriptionId: 'Mã đăng ký',
    subscriptionChecked: 'Kiểm tra đăng ký lần cuối',
    subscriptionError: 'Lỗi đăng ký',
    form: 'Biểu mẫu (page_id) / thư viện (library_id)',
    job: 'Tác vụ nền gần nhất',
    libraryFound: 'Thấy thư viện biểu mẫu (library_found)',
    libraries: 'Số thư viện (libraries)',
    leadsInFile: 'Số khách trong file TikTok (leads_in_file)',
    inserted: 'Khách mới nhập vào website (inserted)',
    completed: 'Khách được bổ sung tên/SĐT (completed)',
    jobError: 'Lỗi tác vụ',
  },
  actions: {
    connect: {
      label: 'Kết nối TikTok',
      hint: 'Mở trang cấp quyền của TikTok. Quản trị Business Center bấm đồng ý, rồi quay lại trang này.',
    },
    check: {
      label: 'Kiểm tra tải khách (chỉ đếm)',
      hint: 'Tải file khách của biểu mẫu và chỉ đếm số lượng. Không ghi gì vào website.',
    },
    subscribe: {
      label: 'Đăng ký nhận khách tự động',
      hint: 'Đăng ký webhook theo thư viện biểu mẫu và xác nhận lại với TikTok.',
    },
    health: {
      label: 'Kiểm tra đăng ký',
      hint: 'Hỏi TikTok xem đăng ký còn hiệu lực không.',
    },
    mockCreate: {
      label: 'Tạo khách thử',
      hint: 'TikTok tạo 1 khách thử cho biểu mẫu. Nhớ xóa sau khi thử.',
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
