// "Cách treo tranh đồng Cội Nguồn Quê Hương chắc chắn, cân đối". Text copied word for word from HangArticle in the
// approved design (DRAFT: the shop still has to read it, above all the kind of hook on the back of the frame).
// Inline links are written [label](/path) and rendered by components/content/InlineText.tsx.
// The body is drawn by components/content/HangArticleBody.tsx (BlogPost.custom = 'how-to-hang').
import type { BlogPost } from '@/lib/content-data'

const PRODUCT = '/products/coi-nguon-que-huong'

export const HANG_ARTICLE = {
  /** Paragraph above the callout; the first link goes to the product page. */
  intro: `Tranh đồng [Cội Nguồn Quê Hương](${PRODUCT}) có khung gỗ thật và tấm đồng chạm nổi, nặng hơn tranh in hay tranh canvas nhiều. Treo đúng cách thì tranh cân đối với phòng và an toàn cho người trong nhà. Từ Nghệ An trở ra Bắc, Đồ Đồng Trường Thơi đến lắp đặt miễn phí; Hà Tĩnh cần chờ ghép chuyến. Nhà ở các tỉnh phía trong, hoặc muốn tự treo, làm theo các bước dưới đây.`,
  callout: {
    lead: 'Không nên treo một mình.',
    text: 'Nhà chỉ có người lớn tuổi, tường gạch lỗ hoặc vách thạch cao thì nên nhờ thợ.',
  },
  tools: {
    heading: 'Dụng cụ cần có',
    text: 'Thước dây, thước thủy, bút chì, máy khoan tường, nở sắt, vít hoặc bách treo, thang chắc chắn và găng tay. Khi mua nở và bách, chọn loại ghi tải trọng ít nhất gấp đôi cân nặng của tranh. Cân cả bức tranh, kể cả khung, trước khi mua nở.',
  },
  wall: {
    heading: 'Chọn mảng tường',
    before: 'Mỗi bên tranh nên còn trống 20–30 cm. Tranh Cội Nguồn Quê Hương của Đồ Đồng Trường Thơi có ba kích thước:',
    head: ['Tường ngang', 'Kích thước tranh'],
    rows: [
      ['1,8–2,2 m', '90×170 cm'],
      ['2,6–3,2 m', '127×237 cm'],
      ['Từ 3,4 m', '155×255 cm'],
    ],
    after:
      'Tránh chỗ nắng chiếu thẳng, sát bếp hoặc tường ẩm. Chưa chắc kích thước nào hợp thì [xem thử bằng camera](/preview?painting=coi-nguon-que-huong) trước khi đặt.',
  },
  height: {
    heading: 'Độ cao treo',
    text: 'Tường trống thì để tâm tranh ngang tầm mắt, cách sàn 1,4–1,6 m. Treo phía trên bộ bàn ghế thì canh tranh vào giữa khoảng trống từ lưng ghế đến trần, mép dưới cách lưng ghế ít nhất 20 cm. Ví dụ ghế cao 1 m, trần cao 3,1 m: tâm tranh Cội Nguồn Quê Hương ở độ cao 2,05 m.',
    diagramLabel: 'Sơ đồ treo: hai điểm treo cách đều tâm, mép dưới tranh cách lưng ghế ít nhất 20 cm',
    caption: 'Hai điểm treo cách đều tâm tranh. Mép dưới tranh cách lưng ghế ít nhất 20 cm.',
  },
  walls: {
    heading: 'Loại tường',
    items: [
      ['Tường gạch đặc, bê tông', 'Treo được. Dùng nở sắt và vít hợp với tường gạch.'],
      ['Tường gạch lỗ', 'Nở thường dễ tuột vì trong gạch rỗng. Nên nhờ thợ chọn nở cho gạch lỗ hoặc bắt xuyên tường.'],
      ['Vách thạch cao', 'Không bắt thẳng vào tấm thạch cao. Phải bắt vào khung xương hoặc gia cố phía sau, do thợ làm.'],
    ],
  },
  steps: {
    heading: 'Các bước treo tranh',
    items: [
      ['Đánh dấu vị trí', 'Kẻ một đường ngang ở độ cao treo và kiểm tra bằng thước thủy. Đánh dấu hai điểm khoan cách đều tâm mảng tường, đúng bằng khoảng cách hai móc sau khung.'],
      ['Kiểm tra dây điện, ống nước', 'Tránh khoan thẳng phía trên và phía dưới ổ cắm, công tắc. Không chắc thì dùng máy dò hoặc hỏi thợ đã làm nhà.'],
      ['Khoan và đóng nở', 'Khoan đúng cỡ nở, thổi sạch bụi trong lỗ rồi đóng nở ngập hết vào phần tường cứng, không chỉ ngập lớp vữa.'],
      ['Bắt vít, thử tải', 'Vặn chặt vít hoặc bách treo. Dùng tay ghì mạnh xuống; nếu nở xoay hoặc lung lay thì phải làm lại ở lỗ khác.'],
      ['Nâng tranh lên', 'Cần ít nhất hai người khỏe, mỗi người đỡ một đầu khung. Đỡ ở cạnh dưới và cạnh bên, không cầm vào tấm đồng.'],
      ['Cân chỉnh', 'Móc xong cả hai bên mới buông tay. Đặt thước thủy lên cạnh trên khung và chỉnh cho ngang.'],
    ],
  },
  rooms: {
    heading: 'Mẫu tranh cho từng phòng',
    text: `Phòng khách và phòng thờ hợp với [Cội Nguồn Quê Hương](${PRODUCT}) và [Vinh Quy Bái Tổ](/products/vinh-quy-bai-to). Phòng làm việc, cửa hàng hợp với [Mã Đáo Thành Công](/products/ma-dao-thanh-cong) và [Thuận Buồm Xuôi Gió](/products/thuan-buom-xuoi-gio). Nhà mới cưới hay chọn [Ngọc Đường Phú Quý](/products/chim-cong) hoặc [Ngọc Đường Phú Quý nền đen](/products/ngoc-duong-phu-quy). Cách treo trong bài dùng được cho mọi mẫu tranh đồng khung gỗ.`,
  },
  after: {
    heading: 'Sau khi treo',
    text: 'Vài tháng một lần, kiểm tra tranh còn ngang và vít còn chặt. Lau tấm đồng bằng khăn mềm khô, không dùng hóa chất tẩy. Tranh của Đồ Đồng Trường Thơi được bảo hành tấm đồng trọn đời, khung gỗ 10 năm.',
  },
  support: {
    heading: 'Hỗ trợ từ Đồ Đồng Trường Thơi',
    /** `{phone}` is replaced with the hotline, formatted 0912.015.596 (never spaces). */
    text: 'Chụp ảnh mảng tường, kèm chiều ngang và loại tường, gửi qua Zalo {phone}. Đồ Đồng Trường Thơi xem giúp kích thước tranh Cội Nguồn Quê Hương và vị trí treo. Shop giao hàng miễn phí toàn quốc, lắp đặt miễn phí từ Nghệ An trở ra Bắc, Hà Tĩnh chờ ghép chuyến.',
    primary: { label: 'Xem tranh Cội Nguồn Quê Hương', href: PRODUCT },
    secondary: 'Gửi ảnh tường qua Zalo',
  },
} as const

// The living room used as the cover: the 127×237 painting on a 3 m wall.
export const HANG_COVER = { wall: 3, sizeIndex: 1, photo: '/room/coi-nguon-que-huong.jpg' } as const

// Plain text of the intro (no link markup) for the list card and the Article data.
const INTRO = HANG_ARTICLE.intro.replace(/\[([^\]]+)\]\([^)]*\)/g, '$1')

export const HOW_TO_HANG_POST: BlogPost = {
  id: 'how-to-hang-a-painting',
  tag: 'Kinh nghiệm',
  title: 'Cách treo tranh đồng Cội Nguồn Quê Hương chắc chắn, cân đối',
  date: '22/12/2026',
  readMinutes: 5,
  excerpt: INTRO,
  // First sentence of the intro, under 160 characters.
  metaDescription: 'Tranh đồng Cội Nguồn Quê Hương có khung gỗ thật và tấm đồng chạm nổi, nặng hơn tranh in hay tranh canvas nhiều.',
  custom: 'how-to-hang',
  // Picture for cards, the Article data and Open Graph. The page itself opens with the living-room drawing.
  heroImage: {
    src: '/craft-detail/khung-go-va-nen-dong.jpg',
    alt: 'Khung gỗ và nền đồng của tranh đồng Cội Nguồn Quê Hương',
  },
  body: { intro: INTRO, sections: [] },
}
