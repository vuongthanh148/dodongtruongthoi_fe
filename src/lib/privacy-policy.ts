// Privacy policy text, approved by Thành. Published as written; change the
// effective date only when the text itself changes.
export const PRIVACY_EFFECTIVE_DATE = '12/12/2026'

export interface PrivacySection {
  heading?: string
  paragraphs?: string[]
  bullets?: string[]
}

export const PRIVACY_TITLE = 'Chính sách bảo mật'

export const PRIVACY_INTRO =
  'Đơn vị vận hành: HỘ KINH DOANH NGUYỄN CÔNG HOÀNG 1995 (mã số thuế 8670345942-001), vận hành website dodong.store dưới thương hiệu Đồ Đồng Trường Thơi. Liên hệ: 0912.01.5596 — support@dodong.store.'

export const PRIVACY_SECTIONS: PrivacySection[] = [
  {
    heading: '1. Dữ liệu chúng tôi thu thập',
    bullets: [
      'Khi bạn nhắn tin cho Fanpage (Facebook Messenger) hoặc điền form tư vấn (TikTok, website): nội dung tin nhắn, tên hiển thị, số điện thoại và thông tin bạn tự cung cấp (ví dụ kích thước, địa chỉ giao hàng).',
      'Khi bạn đặt hàng: thông tin cần để giao hàng, lắp đặt và bảo hành.',
    ],
  },
  {
    heading: '2. Mục đích sử dụng',
    bullets: [
      'Trả lời tư vấn, báo giá, chốt đơn, giao hàng, lắp đặt, bảo hành.',
      'Một phần tin nhắn Messenger được hệ thống trả lời tự động của shop xử lý để phản hồi nhanh; nhân viên shop tiếp nhận khi bạn muốn chốt đơn hoặc cần tư vấn thêm.',
      'Không bán dữ liệu cá nhân cho bên thứ ba. Không dùng số điện thoại của bạn để gửi quảng cáo ngoài phạm vi tư vấn bạn đã yêu cầu.',
    ],
  },
  {
    heading: '3. Chia sẻ với bên cung cấp dịch vụ',
    paragraphs: [
      'Dữ liệu chỉ được xử lý qua các nền tảng phục vụ việc tư vấn và bán hàng: Meta (Messenger), TikTok (form tư vấn), nhà cung cấp hạ tầng lưu trữ và mô hình ngôn ngữ phục vụ trả lời tự động (ví dụ Google Gemini). Số điện thoại trong nội dung tin nhắn được che trước khi gửi tới nhà cung cấp mô hình ngôn ngữ.',
    ],
  },
  {
    heading: '4. Thời gian lưu trữ',
    paragraphs: [
      'Nội dung tin nhắn trong hệ thống trả lời tự động được lưu tối đa 90 ngày. Số điện thoại bạn cung cấp được lưu cùng hồ sơ tư vấn để shop liên hệ lại về đơn hàng và bảo hành. Thông tin đơn hàng được lưu theo quy định về chứng từ bán hàng.',
    ],
  },
  {
    heading: '5. Quyền của bạn',
    paragraphs: [
      'Bạn có thể yêu cầu xem, sửa hoặc xóa thông tin cá nhân của mình bằng cách liên hệ số điện thoại hoặc email ở trên. Chúng tôi xử lý yêu cầu xóa trong 7 ngày làm việc, trừ thông tin phải lưu theo quy định pháp luật (ví dụ chứng từ bán hàng).',
    ],
  },
  {
    heading: '6. Thay đổi chính sách',
    paragraphs: ['Bản cập nhật sẽ được đăng tại trang này kèm ngày hiệu lực mới.'],
  },
]
