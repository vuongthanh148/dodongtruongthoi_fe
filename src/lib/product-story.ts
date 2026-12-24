// Product descriptions for the painting page: one sentence under the name, the lead paragraphs, the meaning of each
// image in the painting, and where it hangs. Generated verbatim from the design file mo-ta.js (DRAFT: the shop reads
// and corrects it against the real paintings before it is final). Keyed by product id. A product without an entry
// shows its CMS description instead.

export interface StoryPart {
  /** Image in the painting, e.g. 'Cây đa'. */
  name: string
  meaning: string
  /** Close-up photo, when there is one. */
  picture?: string
}

export interface ProductStory {
  short: string
  lead: string[]
  parts: StoryPart[]
  /** Where it hangs and when to give it. */
  suits: string
}

export const PRODUCT_STORY: Record<string, ProductStory> = {
  'coi-nguon-que-huong': {
    short: 'Cảnh làng quê Bắc Bộ với cây đa, mái đình và cổng làng.',
    lead: [
      'Ai đi xa cũng có một làng quê để nhớ. Tranh Cội Nguồn Quê Hương gom khung cảnh ấy vào một mảng tường: cây đa cổ thụ tỏa bóng, mái đình cong, cổng làng, con trâu, chiếc xe ngựa và người đi làm đồng về.',
      'Cội là gốc, nguồn là nơi dòng nước bắt đầu. Treo tranh trong nhà là để nhớ ông bà, cha mẹ và nơi mình lớn lên. Với gia đình có con cháu đi làm xa, bức tranh cũng là lời nhắn: quê nhà vẫn ở đây, chờ ngày trở về.',
      'Tranh được thợ Đại Bái chạm tay trên tấm đồng: thúc từ mặt sau cho hình nổi lên, rồi tỉa từng phiến lá, nếp mái ở mặt trước. Vì vậy hai bức cùng mẫu vẫn có nét riêng.',
    ],
    parts: [
      { name: 'Cây đa', meaning: 'Bóng mát của cả làng, nơi nghỉ trưa và kể chuyện xưa. Đây là chi tiết lớn nhất trong tranh.', picture: '/craft-detail/tan-da-chiem-noi.jpg' },
      { name: 'Mái đình, cổng làng', meaning: 'Nơi cả làng tụ họp. Con cháu đi đâu cũng có chỗ để quay về.', picture: '/craft-detail/mai-dinh-cong-lang.jpg' },
      { name: 'Người và cảnh sinh hoạt', meaning: 'Người đi làm đồng, xe ngựa, con trâu: nhịp sống quen thuộc ở quê.', picture: '/craft-detail/nguoi-va-canh-sinh-hoat.jpg' },
      { name: 'Khung gỗ và nền đồng', meaning: 'Khung gỗ chạm hoa văn ở bốn góc, ôm lấy tấm đồng bên trong.', picture: '/craft-detail/khung-go-va-nen-dong.jpg' },
    ],
    suits: 'Phòng khách, phòng thờ. Quà tân gia, quà mừng thọ bố mẹ.',
  },
  'vinh-quy-bai-to': {
    short: 'Cảnh người đỗ đạt trở về làng tạ ơn tổ tiên.',
    lead: [
      'Tranh kể lại ngày người đỗ đạt trở về làng. Việc đầu tiên là về lạy tạ tổ tiên, cha mẹ và thầy dạy, rồi mới nhận lời mừng của họ hàng, làng xóm.',
      'Người Việt treo tranh Vinh Quy Bái Tổ để nhắc con cháu chăm học, thành đạt rồi vẫn nhớ công ơn người đi trước.',
      'Tranh được chạm nổi bằng tay tại làng Đại Bái, Bắc Ninh.',
    ],
    parts: [
      { name: 'Đoàn rước', meaning: 'Niềm vui chung của gia đình và cả làng.' },
      { name: 'Người đỗ đạt', meaning: 'Kết quả của nhiều năm học hành.' },
      { name: 'Lễ tạ tổ tiên', meaning: 'Lòng biết ơn cha mẹ, thầy dạy và ông bà.' },
    ],
    suits: 'Phòng khách, phòng thờ, phòng làm việc. Quà mừng đỗ đạt, thăng chức.',
  },
  'ngoc-duong-phu-quy': {
    short: 'Đàn công bên hoa mẫu đơn, lời chúc nhà cửa sung túc.',
    lead: [
      '“Ngọc đường” chỉ ngôi nhà cao sang, “phú quý” là giàu có và được quý trọng. Tên tranh là lời chúc cho gia chủ.',
      'Trong tranh, đàn công đứng giữa hoa mẫu đơn và cành đào sai quả. Tranh nhiều hoa lá nên làm căn phòng mềm mại và tươi hơn.',
      'Tranh được chạm nổi bằng tay tại làng Đại Bái, Bắc Ninh.',
    ],
    parts: [
      { name: 'Chim công', meaning: 'Vẻ đẹp, sự quý phái và hòa hợp.' },
      { name: 'Hoa mẫu đơn', meaning: 'Phú quý, vẻ đẹp viên mãn.' },
      { name: 'Cành đào', meaning: 'Lời chúc sống lâu, khỏe mạnh.' },
    ],
    suits: 'Phòng khách, phòng ngủ. Quà cưới, quà tân gia, quà mừng thọ.',
  },
  'ma-dao-thanh-cong': {
    short: 'Đàn ngựa phi về phía trước, lời chúc công việc thành công.',
    lead: [
      '“Mã đáo thành công” nghĩa là ngựa về báo tin thắng trận. Ngày nay câu này là lời chúc việc làm ăn đi đến nơi, về đến chốn.',
      'Đàn ngựa cùng phi về một hướng gợi sức bền và tinh thần đồng lòng. Tranh có nhiều chuyển động nên hợp những nơi cần khí thế.',
      'Tranh được chạm nổi bằng tay tại làng Đại Bái, Bắc Ninh.',
    ],
    parts: [
      { name: 'Đàn ngựa', meaning: 'Sức mạnh, sự bền bỉ và đồng lòng.' },
      { name: 'Dáng phi', meaning: 'Công việc tiến nhanh, gặp thuận lợi.' },
    ],
    suits: 'Phòng khách, phòng làm việc, cửa hàng, công ty. Quà khai trương.',
  },
  'thuan-buom-xuoi-gio': {
    short: 'Con thuyền căng buồm giữa sóng, lời chúc mọi việc hanh thông.',
    lead: [
      'Con thuyền lớn căng buồm lướt trên sóng, phía xa là núi và mặt trời. Tranh là lời chúc mọi việc trôi chảy, đi đâu cũng gặp gió thuận.',
      'Người làm ăn, buôn bán hay chọn mẫu này để treo nơi tiếp khách, hoặc tặng nhau khi mở cửa hàng, bắt đầu việc mới.',
      'Tranh được chạm nổi bằng tay tại làng Đại Bái, Bắc Ninh.',
    ],
    parts: [
      { name: 'Thuyền buồm', meaning: 'Công việc thuận lợi, tiến về phía trước.' },
      { name: 'Sóng nước', meaning: 'Thử thách đã vượt qua.' },
      { name: 'Cây tùng', meaning: 'Sự vững vàng, bền lâu.' },
      { name: 'Mặt trời', meaning: 'Khởi đầu sáng sủa.' },
    ],
    suits: 'Phòng khách, phòng làm việc, cửa hàng. Quà khai trương, quà đối tác.',
  },
  'chim-cong': {
    short: 'Chim công xòe đuôi, biểu tượng của vẻ đẹp và sự sung túc.',
    lead: [
      'Chim công được xem là loài chim đẹp và quý phái. Trong tranh, bộ đuôi là phần được chạm nhiều nhất, từng sợi lông nổi rõ trên nền đồng.',
      'Tranh Ngọc Đường Phú Quý gợi sự sung túc và hòa hợp trong gia đình, nên hay được chọn cho nhà mới.',
      'Tranh được chạm nổi bằng tay tại làng Đại Bái, Bắc Ninh.',
    ],
    parts: [
      { name: 'Chim công', meaning: 'Vẻ đẹp, sự quý phái và hòa hợp.' },
      { name: 'Bộ đuôi xòe', meaning: 'Cuộc sống sung túc, đủ đầy.' },
    ],
    suits: 'Phòng khách, phòng ngủ. Quà cưới, quà tân gia.',
  },
  'bua-tiec-ly': {
    short: 'Chúa Giêsu và mười hai môn đệ trong bữa ăn cuối cùng.',
    lead: [
      'Tranh khắc họa bữa ăn cuối cùng của Chúa Giêsu với mười hai môn đệ trước cuộc thương khó.',
      'Với gia đình Công giáo, đây là hình ảnh của tình yêu thương, sự hiệp nhất và lời nhắc cùng nhau cầu nguyện mỗi bữa cơm.',
      'Tranh được chạm nổi bằng tay tại làng Đại Bái, Bắc Ninh.',
    ],
    parts: [
      { name: 'Chúa Giêsu', meaning: 'Ngồi giữa bàn tiệc, trung tâm của bức tranh.' },
      { name: 'Mười hai môn đệ', meaning: 'Sự quây quần quanh một bàn ăn.' },
      { name: 'Bánh và rượu', meaning: 'Dấu chỉ của Bí tích Thánh Thể.' },
    ],
    suits: 'Phòng ăn, phòng khách, cạnh bàn thờ Chúa. Quà tân gia, quà cưới cho gia đình Công giáo.',
  },
}
