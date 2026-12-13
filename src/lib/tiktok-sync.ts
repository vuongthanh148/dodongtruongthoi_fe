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
  subtitle: 'Cho website tự nhận khách điền form quảng cáo TikTok và kiểm tra khách có về đủ không.',
  loadError: 'Không tải được trạng thái. Kiểm tra mạng rồi thử lại.',
  refresh: 'Tải lại trạng thái',
  statusTitle: 'Trạng thái',
  actionsTitle: 'Thao tác',
  resultTitle: 'Kết quả lần bấm gần nhất',
  noResult: 'Chưa bấm nút nào.',
  yes: 'Có',
  no: 'Chưa',
  rows: {
    app: 'Đã cài đặt ứng dụng TikTok',
    connected: 'Đã kết nối tài khoản TikTok',
    authorizedAt: 'Kết nối lúc',
    subscribed: 'Tự động nhận khách mới từ TikTok',
    subscriptionId: 'Mã theo dõi nhận khách',
    subscriptionChecked: 'Lần kiểm tra gần nhất',
    subscriptionError: 'Lỗi nhận khách tự động',
    formId: 'Mã trang form',
    libraryId: 'Mã nhóm form đăng ký',
    job: 'Lần xử lý gần nhất',
    libraryFound: 'Tìm thấy nhóm form đăng ký',
    libraries: 'Số nhóm form tìm thấy',
    leadsInFile: 'Số khách tìm thấy ở TikTok',
    inserted: 'Khách mới nhập vào website',
    completed: 'Khách được bổ sung thông tin',
    jobError: 'Lỗi khi xử lý',
  },
  techTitle: 'Thông tin kỹ thuật',
  techHint: 'Chỉ cần khi nhờ người cài đặt kiểm tra giúp.',
  noError: 'Không có lỗi',
  actions: {
    connect: {
      label: 'Kết nối TikTok',
      reconnectLabel: 'Kết nối lại',
      hint: 'Mở trang của TikTok để cho phép website lấy khách. Người quản lý tài khoản TikTok bấm đồng ý, rồi quay lại trang này.',
      reconnectHint: 'Đã kết nối. Chỉ kết nối lại khi TikTok báo mất quyền hoặc đổi tài khoản.',
    },
    check: {
      label: 'Đếm khách trên TikTok',
      hint: 'Chỉ đếm số khách đang có trên TikTok. Không thêm gì vào website.',
    },
    subscribe: {
      label: 'Bật nhận khách tự động',
      hint: 'Báo TikTok gửi khách mới về website ngay khi khách điền form.',
    },
    health: {
      label: 'Kiểm tra nhận khách tự động',
      hint: 'Hỏi TikTok xem việc gửi khách về website còn hoạt động không.',
    },
    mockCreate: {
      label: 'Tạo khách thử',
      hint: 'TikTok tạo 1 khách thử để kiểm tra khách có về website không. Nhớ xóa sau khi thử.',
    },
    mockDelete: {
      label: 'Xóa khách thử',
      hint: 'Xóa khách thử ở TikTok (khách thử trên website xóa ở trang Khách TikTok).',
    },
    importLeads: {
      label: 'Nhập khách từ TikTok',
      hint: 'Thêm vào website những khách có ở TikTok mà website chưa có, và bổ sung tên/SĐT còn thiếu.',
      warn: 'Khách đã bị xóa khỏi website sẽ được thêm lại. Chỉ dùng khi cần lấy khách cũ.',
      confirm: 'Xác nhận nhập',
      cancel: 'Hủy',
    },
  },
  working: 'Đang xử lý…',
  jobRunning: 'Đang xử lý, trang tự cập nhật…',
  jobKinds: {
    check: 'Đếm khách trên TikTok',
    import: 'Nhập khách',
    fill: 'Bổ sung thông tin còn thiếu',
  } as Record<string, string>,
  jobStates: {
    running: 'đang chạy',
    done: 'xong',
    failed: 'lỗi',
  } as Record<string, string>,
}
