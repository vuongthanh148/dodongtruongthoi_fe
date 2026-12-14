'use client'

import { useEffect, useState } from 'react'
import { toast } from 'sonner'
import { AdminGuard } from '@/components/admin/AdminGuard'
import { AdminLayout } from '@/components/admin/AdminLayout'
import { adminGet, adminPut } from '@/lib/admin-api'
import {
  DEFAULT_THEME_CONFIG,
  THEME_IDS,
  THEME_LABELS,
  contrastWarnings,
  isThemeMode,
  parseThemeConfig,
  type EffectType,
  type ThemeColors,
  type ThemeConfig,
  type ThemeId,
  type ThemeMode,
} from '@/lib/theme-config'
import { THEME_MODES } from '@/lib/themes'

const COLOR_FIELDS: Array<{ key: keyof ThemeColors; label: string; hint: string }> = [
  { key: 'primary', label: 'Màu chính', hint: 'Nút, liên kết, nhấn mạnh' },
  { key: 'accent', label: 'Màu nhấn phụ', hint: 'Đường viền vàng, chi tiết trang trí' },
  { key: 'background', label: 'Nền trang', hint: 'Nền chung của website' },
  { key: 'surface', label: 'Nền thẻ', hint: 'Thẻ sản phẩm, khung nội dung' },
  { key: 'text', label: 'Màu chữ', hint: 'Chữ chính, giá' },
]

const EFFECT_LABELS: Record<EffectType, string> = {
  none: 'Không có',
  petals: 'Hoa đào rơi',
  snow: 'Tuyết rơi',
  embers: 'Tàn lửa / ánh đồng',
}

const card = { background: 'var(--admin-surface)', border: '1px solid var(--admin-border)', borderRadius: 8, padding: 14, maxWidth: 900, marginBottom: 14 } as const
const input = { border: '1px solid var(--admin-border)', borderRadius: 6, padding: '7px 9px', fontSize: 14, width: '100%' } as const
const label = { display: 'grid', gap: 4, fontSize: 13, color: 'var(--admin-ink-2)' } as const

export default function AdminThemesPage() {
  const [mode, setMode] = useState<ThemeMode>('auto')
  const [config, setConfig] = useState<ThemeConfig>(DEFAULT_THEME_CONFIG)
  const [tab, setTab] = useState<ThemeId>('tet')
  const [loaded, setLoaded] = useState(false)
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    adminGet<Record<string, string>>('/settings')
      .then((json) => {
        if (json) {
          if (isThemeMode(json.active_theme)) setMode(json.active_theme)
          setConfig(parseThemeConfig(json.theme_config))
        }
      })
      .catch(() => toast.error('Không tải được cài đặt giao diện.'))
      .finally(() => setLoaded(true))
  }, [])

  const t = config.themes[tab]
  const warnings = contrastWarnings(t.colors)

  function patchTheme(id: ThemeId, f: (e: ThemeConfig['themes'][ThemeId]) => ThemeConfig['themes'][ThemeId]) {
    setConfig((c) => ({ ...c, themes: { ...c.themes, [id]: f(c.themes[id]) } }))
  }

  function patchWindow(id: 'christmas' | 'tet', key: 'start' | 'end', value: string) {
    setConfig((c) => ({
      ...c,
      schedule: { ...c.schedule, windows: { ...c.schedule.windows, [id]: { ...c.schedule.windows[id], [key]: value } } },
    }))
  }

  async function save() {
    setSaving(true)
    try {
      const saved = await adminPut<Record<string, string>>('/settings', {
        active_theme: mode,
        theme_config: JSON.stringify(config),
      })
      if (saved) {
        toast.success('Đã lưu. Website cập nhật ở lần tải trang kế tiếp, không cần deploy.')
        return
      }
      toast.error('Lưu thất bại, chưa có gì được lưu. Kiểm tra màu (#rrggbb), ngày (năm-tháng-ngày) và link.')
    } catch {
      toast.error('Lưu thất bại, chưa có gì được lưu. Kiểm tra màu (#rrggbb), ngày (năm-tháng-ngày) và link.')
    } finally {
      setSaving(false)
    }
  }

  return (
    <AdminGuard>
      <AdminLayout title="Giao diện theo mùa" subtitle="Màu sắc, banner, hiệu ứng và lịch tự động. Lưu xong là website đổi ngay, không cần deploy.">
        {!loaded ? (
          <p>Đang tải…</p>
        ) : (
          <>
            <section style={card}>
              <h2 style={{ margin: '0 0 6px', fontSize: 18, fontWeight: 700 }}>1. Giao diện đang dùng</h2>
              <p style={{ margin: '0 0 10px', color: 'var(--admin-muted)', fontSize: 13 }}>
                Chọn một giao diện cụ thể để ép dùng ngay (bỏ qua lịch). Chọn “Tự động” để chạy theo lịch bên dưới.
              </p>
              <div style={{ display: 'grid', gap: 8 }}>
                {THEME_MODES.map((m) => (
                  <label key={m.id} style={{ border: '1px solid var(--admin-border)', borderRadius: 8, padding: '9px 12px', cursor: 'pointer', background: mode === m.id ? 'var(--admin-primary-subtle)' : 'var(--admin-surface)' }}>
                    <span style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                      <input type="radio" name="mode" checked={mode === m.id} onChange={() => setMode(m.id)} />
                      <strong>{m.label}</strong>
                    </span>
                    <span style={{ fontSize: 13, color: 'var(--admin-muted)' }}>{m.description}</span>
                  </label>
                ))}
              </div>
            </section>

            <section style={card}>
              <h2 style={{ margin: '0 0 6px', fontSize: 18, fontWeight: 700 }}>2. Lịch tự động (giờ Việt Nam)</h2>
              <label style={{ display: 'flex', gap: 8, alignItems: 'center', marginBottom: 10 }}>
                <input
                  type="checkbox"
                  checked={config.schedule.enabled}
                  onChange={(e) => setConfig((c) => ({ ...c, schedule: { ...c.schedule, enabled: e.target.checked } }))}
                />
                Bật lịch tự động (tắt thì “Tự động” luôn là Mặc định)
              </label>
              <div style={{ display: 'grid', gap: 10, gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))' }}>
                {(['christmas', 'tet'] as const).map((id) => (
                  <fieldset key={id} style={{ border: '1px solid var(--admin-border)', borderRadius: 8, padding: 10 }}>
                    <legend style={{ fontWeight: 700, padding: '0 6px' }}>{THEME_LABELS[id]}</legend>
                    <div style={{ display: 'grid', gap: 8, gridTemplateColumns: '1fr 1fr' }}>
                      <label style={label}>
                        Từ ngày
                        <input type="date" style={input} value={config.schedule.windows[id].start} onChange={(e) => patchWindow(id, 'start', e.target.value)} />
                      </label>
                      <label style={label}>
                        Đến hết ngày
                        <input type="date" style={input} value={config.schedule.windows[id].end} onChange={(e) => patchWindow(id, 'end', e.target.value)} />
                      </label>
                    </div>
                  </fieldset>
                ))}
              </div>
            </section>

            <section style={card}>
              <h2 style={{ margin: '0 0 10px', fontSize: 18, fontWeight: 700 }}>3. Chỉnh từng giao diện</h2>
              <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginBottom: 14 }}>
                {THEME_IDS.map((id) => (
                  <button
                    key={id}
                    type="button"
                    onClick={() => setTab(id)}
                    style={{ border: '1px solid var(--admin-border)', borderRadius: 6, padding: '7px 12px', cursor: 'pointer', fontWeight: 600, background: tab === id ? 'var(--admin-primary)' : 'var(--admin-surface)', color: tab === id ? '#fff' : 'var(--admin-ink)' }}
                  >
                    {THEME_LABELS[id]}
                  </button>
                ))}
                <a href={`/?theme=${tab}`} target="_blank" rel="noreferrer" style={{ marginLeft: 'auto', alignSelf: 'center', fontSize: 14, display: 'inline-flex', minHeight: 44, alignItems: 'center' }}>
                  Xem thử “{THEME_LABELS[tab]}” (chỉ bạn thấy) ↗
                </a>
              </div>

              <h3 style={{ margin: '0 0 8px', fontSize: 15 }}>Màu sắc</h3>
              <div style={{ display: 'grid', gap: 10, gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))' }}>
                {COLOR_FIELDS.map((f) => (
                  <label key={f.key} style={label}>
                    <span>
                      <strong>{f.label}</strong> <span style={{ color: 'var(--admin-muted)' }}>· {f.hint}</span>
                    </span>
                    <span style={{ display: 'flex', gap: 6 }}>
                      <input type="color" value={t.colors[f.key]} onChange={(e) => patchTheme(tab, (x) => ({ ...x, colors: { ...x.colors, [f.key]: e.target.value } }))} style={{ width: 44, height: 34, padding: 0, border: '1px solid var(--admin-border)', borderRadius: 6 }} />
                      <input
                        style={input}
                        value={t.colors[f.key]}
                        maxLength={7}
                        onChange={(e) => patchTheme(tab, (x) => ({ ...x, colors: { ...x.colors, [f.key]: e.target.value } }))}
                      />
                    </span>
                  </label>
                ))}
              </div>
              {warnings.length > 0 && (
                <ul style={{ margin: '10px 0 0', padding: '8px 8px 8px 24px', background: 'var(--admin-warn-bg)', color: 'var(--admin-warn)', borderRadius: 6, fontSize: 13 }}>
                  {warnings.map((w) => (
                    <li key={w.pair}>
                      Khó đọc: {w.pair} đạt {w.ratio}:1 (nên từ {w.min}:1).
                    </li>
                  ))}
                </ul>
              )}
              <button type="button" onClick={() => patchTheme(tab, (x) => ({ ...x, colors: DEFAULT_THEME_CONFIG.themes[tab].colors }))} style={{ marginTop: 8, background: 'none', border: 'none', color: 'var(--admin-info)', cursor: 'pointer', padding: 0 }}>
                Khôi phục màu gốc của “{THEME_LABELS[tab]}”
              </button>

              <h3 style={{ margin: '18px 0 8px', fontSize: 15 }}>Banner trang chủ</h3>
              <label style={{ display: 'flex', gap: 8, alignItems: 'center', marginBottom: 8 }}>
                <input type="checkbox" checked={t.banner.active} onChange={(e) => patchTheme(tab, (x) => ({ ...x, banner: { ...x.banner, active: e.target.checked } }))} />
                Dùng banner riêng của giao diện này (tắt thì dùng banner chung ở mục Banners)
              </label>
              <div style={{ display: 'grid', gap: 10, gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))' }}>
                <label style={{ ...label, gridColumn: '1 / -1' }}>
                  Link ảnh (https://… hoặc /đường-dẫn)
                  <input style={input} value={t.banner.image} onChange={(e) => patchTheme(tab, (x) => ({ ...x, banner: { ...x.banner, image: e.target.value } }))} />
                </label>
                <label style={label}>
                  Tiêu đề
                  <input style={input} maxLength={120} value={t.banner.title} onChange={(e) => patchTheme(tab, (x) => ({ ...x, banner: { ...x.banner, title: e.target.value } }))} />
                </label>
                <label style={label}>
                  Nút (chữ)
                  <input style={input} maxLength={40} value={t.banner.ctaLabel} onChange={(e) => patchTheme(tab, (x) => ({ ...x, banner: { ...x.banner, ctaLabel: e.target.value } }))} />
                </label>
                <label style={{ ...label, gridColumn: '1 / -1' }}>
                  Mô tả ngắn
                  <input style={input} maxLength={300} value={t.banner.subtitle} onChange={(e) => patchTheme(tab, (x) => ({ ...x, banner: { ...x.banner, subtitle: e.target.value } }))} />
                </label>
                <label style={{ ...label, gridColumn: '1 / -1' }}>
                  Nút (link, ví dụ /products)
                  <input style={input} value={t.banner.ctaLink} onChange={(e) => patchTheme(tab, (x) => ({ ...x, banner: { ...x.banner, ctaLink: e.target.value } }))} />
                </label>
              </div>

              <h3 style={{ margin: '18px 0 8px', fontSize: 15 }}>Hiệu ứng</h3>
              <div style={{ display: 'grid', gap: 10, gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', alignItems: 'end' }}>
                <label style={label}>
                  Kiểu
                  <select style={input} value={t.effect.type} onChange={(e) => patchTheme(tab, (x) => ({ ...x, effect: { ...x.effect, type: e.target.value as EffectType } }))}>
                    {(Object.keys(EFFECT_LABELS) as EffectType[]).map((k) => (
                      <option key={k} value={k}>
                        {EFFECT_LABELS[k]}
                      </option>
                    ))}
                  </select>
                </label>
                <label style={label}>
                  Mật độ: {t.effect.intensity}%
                  <input type="range" min={0} max={100} step={5} value={t.effect.intensity} onChange={(e) => patchTheme(tab, (x) => ({ ...x, effect: { ...x.effect, intensity: Number(e.target.value) } }))} />
                </label>
                <label style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                  <input type="checkbox" checked={t.effect.enabled} onChange={(e) => patchTheme(tab, (x) => ({ ...x, effect: { ...x.effect, enabled: e.target.checked } }))} />
                  Bật hiệu ứng
                </label>
              </div>
              <p style={{ margin: '8px 0 0', fontSize: 12, color: 'var(--admin-muted)' }}>
                Hiệu ứng tự tắt khi khách bật “giảm chuyển động” trong máy, và nhẹ hơn trên điện thoại / máy tính bảng.
              </p>
            </section>

            <button
              type="button"
              onClick={save}
              disabled={saving}
              style={{ border: 'none', background: 'var(--admin-primary)', color: '#fff', borderRadius: 6, padding: '10px 18px', cursor: 'pointer', fontWeight: 700, opacity: saving ? 0.6 : 1 }}
            >
              {saving ? 'Đang lưu…' : 'Lưu giao diện'}
            </button>
          </>
        )}
      </AdminLayout>
    </AdminGuard>
  )
}
