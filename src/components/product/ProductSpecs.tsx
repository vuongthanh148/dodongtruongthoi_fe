import Link from 'next/link'
import { SectionTitle } from '@/components/ui/SectionTitle'
import { ROOM_SIZES } from '@/lib/room-fit'

export interface SpecRow {
  id: string
  label: string
  value: React.ReactNode
}

export interface SpecGroup {
  id: 'painting' | 'hanging' | 'delivery'
  title: string
  rows: SpecRow[]
}

interface BuildInput {
  /** Chosen size, as in ROOM_SIZES (code); undefined when the size has no known wall width. */
  sizeCode?: string
  sizeText: string
  /** 'Tấm đồng vàng' etc. already built from the chosen option, or null. */
  material: string | null
  /** 'Gỗ sồi' etc., or null when the product has no frame option. */
  frame: string | null
  /** 'Hàng thường' etc., only when the product has the grade option. */
  grade: string | null
  /** story.suits; row hidden when empty. */
  suits: string | null
  /** CMS spec entries the table does not cover, appended to the first table. */
  extra: Array<{ key: string; label: string; value: string }>
}

const HANGING_GUIDE = '/guides/how-to-hang-a-painting'

export function buildSpecGroups(input: BuildInput): SpecGroup[] {
  const wall = ROOM_SIZES.find((s) => s.code === input.sizeCode)?.wall
  const painting: SpecRow[] = [
    { id: 'size', label: 'Kích thước', value: `${input.sizeText} cm (cao × ngang)` },
    { id: 'material', label: 'Chất liệu', value: input.material ?? 'Tấm đồng' },
    ...(input.frame ? [{ id: 'frame', label: 'Khung', value: input.frame }] : []),
    { id: 'light', label: 'Đèn', value: 'Có đèn LED' },
    ...(input.grade ? [{ id: 'grade', label: 'Loại hàng', value: input.grade }] : []),
    { id: 'method', label: 'Cách làm', value: 'Chạm nổi bằng tay' },
    { id: 'origin', label: 'Nơi làm', value: 'Làng Đại Bái, Gia Bình, Bắc Ninh' },
    { id: 'thickness', label: 'Độ dày tấm đồng', value: '6 zem (0,6 mm)' },
    ...input.extra.map((e) => ({ id: `cms-${e.key}`, label: e.label, value: e.value })),
  ]
  const hanging: SpecRow[] = [
    ...(wall ? [{ id: 'wallWidth', label: 'Chiều ngang tường', value: wall.charAt(0).toLocaleUpperCase('vi') + wall.slice(1) }] : []),
    {
      id: 'hangHeight',
      label: 'Độ cao treo',
      value: 'Tâm tranh ngang tầm mắt, 1,4–1,6 m. Treo trên ghế thì canh giữa khoảng trống từ lưng ghế đến trần.',
    },
    {
      id: 'hanging',
      label: 'Cách treo',
      value: (
        <Link href={HANGING_GUIDE} className="-my-2.5 inline-flex min-h-11 items-center font-semibold text-[var(--accent)] underline">
          Xem hướng dẫn treo tranh →
        </Link>
      ),
    },
    ...(input.suits ? [{ id: 'suits', label: 'Phù hợp', value: input.suits }] : []),
    { id: 'cleaning', label: 'Vệ sinh', value: 'Lau bằng khăn mềm khô, không dùng hóa chất tẩy' },
    { id: 'avoid', label: 'Nên tránh', value: 'Nắng chiếu thẳng, hơi nóng và dầu mỡ bếp' },
  ]
  const delivery: SpecRow[] = [
    { id: 'delivery', label: 'Giao hàng', value: 'Miễn phí toàn quốc, 3–7 ngày' },
    {
      id: 'installation',
      label: 'Lắp đặt',
      value: 'Miễn phí từ Nghệ An trở ra Bắc. Hà Tĩnh: miễn phí, chờ ghép chuyến. Các tỉnh phía trong: chỉ giao hàng, miễn phí.',
    },
    { id: 'receive', label: 'Nhận hàng', value: 'Kiểm tra tranh trước khi thanh toán' },
    { id: 'warranty', label: 'Bảo hành', value: 'Tấm đồng trọn đời, khung gỗ 10 năm' },
  ]
  return [
    { id: 'painting', title: 'Tranh', rows: painting },
    { id: 'hanging', title: 'Treo và bảo quản', rows: hanging },
    { id: 'delivery', title: 'Giao hàng và bảo hành', rows: delivery },
  ]
}

// "Thông số": three tables; the first rows follow the choices in the buy box.
export function ProductSpecs({ groups }: { groups: SpecGroup[] }) {
  return (
    <section>
      <SectionTitle title="Thông số" />
      {groups.map((group, n) => (
        <div key={group.id} className={n ? 'mt-4 md:mt-6' : ''}>
          <h3 className="m-0 border-b border-[var(--border-gold)] pb-1.5 md:pb-2 text-[16px] md:text-[17px] font-semibold leading-[24px] text-[var(--accent)]">
            {group.title}
          </h3>
          <table className="w-full border-collapse text-body leading-[22px] md:leading-[24px]">
            <tbody>
              {group.rows.map((row, i) => (
                <tr key={row.id} className={i ? 'border-t border-[var(--border-soft)]' : ''}>
                  <th scope="row" className="w-[108px] py-[7px] md:py-[11px] pr-3 text-left align-top font-normal text-[var(--text-muted-strong)] md:w-[190px]">
                    {row.label}
                  </th>
                  <td className="py-[7px] md:py-[11px] align-top">{row.value}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ))}
    </section>
  )
}
