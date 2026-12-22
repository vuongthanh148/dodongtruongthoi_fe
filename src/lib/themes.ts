import { THEME_IDS, THEME_LABELS, type ThemeId, type ThemeMode } from './theme-config'

export { THEME_IDS, THEME_LABELS }
export type { ThemeId, ThemeMode }

export const THEME_MODES: ReadonlyArray<{ id: ThemeMode; label: string; description: string }> = [
  { id: 'auto', label: 'Tự động', description: 'Đổi theo lịch bên dưới' },
  { id: 'tet', label: 'Tết', description: 'Đỏ, vàng, hoa đào' },
  { id: 'christmas', label: 'Giáng sinh', description: 'Xanh thông, đỏ, dây đèn' },
  { id: 'default', label: 'Mặc định', description: 'Nâu đồng' },
  { id: 'dong-dem', label: 'Đồng đêm', description: 'Nền tối, vàng đồng' },
]
