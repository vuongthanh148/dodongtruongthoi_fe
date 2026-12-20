import { THEME_IDS, THEME_LABELS, type ThemeId, type ThemeMode } from './theme-config'

export { THEME_IDS, THEME_LABELS }
export type { ThemeId, ThemeMode }

export const THEME_MODES: ReadonlyArray<{ id: ThemeMode; label: string; description: string }> = [
  { id: 'auto', label: 'Tự động theo lịch', description: 'Giáng sinh 15/12–26/12 (khi đã mở khoá), Tết 08/01–20/02 (có thể sửa), ngoài lịch là Tết mùa này' },
  { id: 'default', label: 'Mặc định', description: 'Đỏ thẫm · vàng đồng · quanh năm' },
  { id: 'tet', label: 'Tết', description: 'Đỏ son · vàng đồng · hoạ tiết Tết toàn trang' },
  { id: 'christmas', label: 'Giáng sinh', description: 'Đỏ thẫm · xanh thông · hoạ tiết Giáng sinh toàn trang (đang khoá, khách chưa thấy)' },
  { id: 'dong-dem', label: 'Đồng đêm', description: 'Nền tối nâu đồng · tàn lửa nhẹ' },
]
