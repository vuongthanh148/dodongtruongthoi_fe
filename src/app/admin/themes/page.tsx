'use client'

import { useEffect, useState } from 'react'
import { toast } from 'sonner'
import { AdminGuard } from '@/components/admin/AdminGuard'
import { AdminLayout } from '@/components/admin/AdminLayout'
import { CMS_BTN, CMS_BTN_PRIMARY, CMS_INPUT, CMS_SUMMARY, CmsCard, CmsField } from '@/components/admin/cms'
import { adminGet, adminPut } from '@/lib/admin-api'
import {
  DEFAULT_THEME_CONFIG,
  FALLBACK_THEME,
  THEME_IDS,
  THEME_LABELS,
  contrastWarnings,
  isThemeMode,
  parseThemeConfig,
  resolveTheme,
  scheduledTheme,
  todayInVietnam,
  type EffectType,
  type ThemeBanner,
  type ThemeColors,
  type ThemeEffect,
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

export default function AdminThemesPage() {
  const [mode, setMode] = useState<ThemeMode>('auto')
  const [config, setConfig] = useState<ThemeConfig>(DEFAULT_THEME_CONFIG)
  const [tab, setTab] = useState<ThemeId>('tet')
  const [state, setState] = useState<'loading' | 'ready' | 'failed'>('loading')
  // Theme that visitors get now: follows what is saved, not what is being edited.
  const [live, setLive] = useState<ThemeId>(FALLBACK_THEME)
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    adminGet<Record<string, string>>('/settings').then((json) => {
      if (json) {
        const saved = parseThemeConfig(json.theme_config)
        if (isThemeMode(json.active_theme)) setMode(json.active_theme)
        setConfig(saved)
        setLive(resolveTheme(json.active_theme, saved, todayInVietnam(new Date())))
      }
      // Without the saved settings a save would overwrite them with the defaults, so the form stays closed.
      setState(json ? 'ready' : 'failed')
    })
  }, [])

  const t = config.themes[tab]
  const warnings = contrastWarnings(t.colors)

  function patchTheme(id: ThemeId, f: (e: ThemeConfig['themes'][ThemeId]) => ThemeConfig['themes'][ThemeId]) {
    setConfig((c) => ({ ...c, themes: { ...c.themes, [id]: f(c.themes[id]) } }))
  }

  const setColor = (key: keyof ThemeColors, value: string) => patchTheme(tab, (x) => ({ ...x, colors: { ...x.colors, [key]: value } }))
  const setBanner = (patch: Partial<ThemeBanner>) => patchTheme(tab, (x) => ({ ...x, banner: { ...x.banner, ...patch } }))
  const setEffect = (patch: Partial<ThemeEffect>) => patchTheme(tab, (x) => ({ ...x, effect: { ...x.effect, ...patch } }))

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
        setLive(resolveTheme(mode, config, todayInVietnam(new Date())))
        toast.success('Đã lưu')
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
      <AdminLayout
        title="Giao diện theo mùa"
        subtitle="Áp dụng cho toàn bộ website"
        save={{ viewHref: `/?theme=${mode === 'auto' ? scheduledTheme(config, todayInVietnam(new Date())) : mode}`, saving, disabled: state !== 'ready', onSave: save }}
      >
        {state === 'loading' ? <p>Đang tải…</p> : null}
        {state === 'failed' ? <p role="alert">Không tải được cài đặt giao diện. Vui lòng tải lại trang.</p> : null}
        {state === 'ready' ? (
          <div className="grid max-w-[860px] gap-3 md:gap-4">
            <p className="m-0 rounded-lg border border-[var(--admin-ok)] bg-[var(--admin-ok-bg)] px-4 py-3 text-[15px] font-semibold text-[var(--admin-ok)]">
              Đang dùng: {THEME_LABELS[live]}
            </p>

            <CmsCard title="Chọn giao diện">
              <div role="radiogroup" aria-label="Giao diện" className="grid grid-cols-1 gap-2.5 md:grid-cols-2">
                {THEME_MODES.map((m) => {
                  const on = mode === m.id
                  const colors = m.id === 'auto' ? null : config.themes[m.id].colors
                  return (
                    <label
                      key={m.id}
                      className={`flex min-h-[72px] cursor-pointer items-center gap-3 rounded-lg px-3.5 py-2.5 has-[:focus-visible]:outline has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-[var(--admin-primary)] ${
                        on ? 'border-2 border-[var(--admin-primary)] bg-[var(--admin-primary-subtle)]' : 'border border-[var(--admin-border)] bg-[var(--admin-surface)]'
                      }`}
                    >
                      <input type="radio" name="mode" checked={on} onChange={() => setMode(m.id)} className="shrink-0 accent-[var(--admin-primary)]" />
                      <span className="min-w-0 flex-1">
                        <span className="block text-[16px] font-semibold">{m.label}</span>
                        <span className="block text-[14px] leading-normal text-[var(--admin-ink-2)]">{m.description}</span>
                      </span>
                      {colors ? (
                        <span aria-hidden="true" className="flex shrink-0 overflow-hidden rounded-md border border-[var(--admin-border)]">
                          {[(m.id === 'christmas' && colors.dark) || colors.primary, m.id === 'christmas' ? colors.primary : colors.accent, colors.background].map((c, i) => (
                            <span key={i} className="h-9 w-[18px]" style={{ background: c }} />
                          ))}
                        </span>
                      ) : null}
                    </label>
                  )
                })}
              </div>
            </CmsCard>

            {mode === 'auto' ? (
              <CmsCard title="Lịch tự động" sub="Giờ Việt Nam. Ngoài lịch dùng giao diện của mùa hiện tại.">
                <label className="flex items-center gap-2.5 text-[15px]">
                  <input
                    type="checkbox"
                    checked={config.schedule.enabled}
                    onChange={(e) => setConfig((c) => ({ ...c, schedule: { ...c.schedule, enabled: e.target.checked } }))}
                    className="accent-[var(--admin-primary)]"
                  />
                  Bật lịch tự động
                </label>
                {(['christmas', 'tet'] as const).map((id) => (
                  <div key={id} role="group" aria-label={THEME_LABELS[id]} className="grid grid-cols-1 items-end gap-3 min-[360px]:grid-cols-2 md:grid-cols-[120px_1fr_1fr]">
                    <b className="self-center text-[15px] min-[360px]:col-span-2 md:col-span-1">{THEME_LABELS[id]}</b>
                    <CmsField label="Từ ngày">
                      <input type="date" value={config.schedule.windows[id].start} onChange={(e) => patchWindow(id, 'start', e.target.value)} className={CMS_INPUT} />
                    </CmsField>
                    <CmsField label="Đến hết ngày">
                      <input type="date" value={config.schedule.windows[id].end} onChange={(e) => patchWindow(id, 'end', e.target.value)} className={CMS_INPUT} />
                    </CmsField>
                  </div>
                ))}
              </CmsCard>
            ) : null}

            <CmsCard>
              <details>
                <summary className={CMS_SUMMARY}>Tùy chỉnh</summary>
                <div className="mt-3 grid gap-5">
                  <div className="flex flex-wrap gap-2">
                    {THEME_IDS.map((id) => (
                      <button key={id} type="button" aria-pressed={tab === id} onClick={() => setTab(id)} className={tab === id ? CMS_BTN_PRIMARY : CMS_BTN}>
                        {THEME_LABELS[id]}
                      </button>
                    ))}
                  </div>

                  <div className="grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-3">
                    {COLOR_FIELDS.map((f) => (
                      <CmsField key={f.key} label={f.label} hint={f.hint}>
                        <span className="flex gap-2">
                          <input
                            type="color"
                            aria-label={`${f.label}: bảng màu`}
                            value={t.colors[f.key]}
                            onChange={(e) => setColor(f.key, e.target.value)}
                            className="h-11 w-11 shrink-0 rounded-md border border-[var(--admin-border)] p-0.5"
                          />
                          <input value={t.colors[f.key]} maxLength={7} onChange={(e) => setColor(f.key, e.target.value)} className={CMS_INPUT} />
                        </span>
                      </CmsField>
                    ))}
                  </div>
                  {warnings.length > 0 ? (
                    <ul className="m-0 rounded-md bg-[var(--admin-warn-bg)] py-2 pl-6 pr-3 text-[14px] text-[var(--admin-warn)]">
                      {warnings.map((w) => (
                        <li key={w.pair}>
                          Khó đọc: {w.pair} đạt {w.ratio}:1 (nên từ {w.min}:1).
                        </li>
                      ))}
                    </ul>
                  ) : null}
                  <button type="button" onClick={() => patchTheme(tab, (x) => ({ ...x, colors: DEFAULT_THEME_CONFIG.themes[tab].colors }))} className={`${CMS_BTN} justify-self-start`}>
                    Khôi phục màu mặc định
                  </button>

                  <div className="grid gap-3 border-t border-[var(--admin-border-soft)] pt-4">
                    <h3 className="m-0 text-[16px] font-semibold">Banner</h3>
                    <label className="flex items-center gap-2.5 text-[15px]">
                      <input type="checkbox" checked={t.banner.active} onChange={(e) => setBanner({ active: e.target.checked })} className="accent-[var(--admin-primary)]" />
                      Dùng banner riêng cho giao diện này
                    </label>
                    <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                      <CmsField label="Link ảnh">
                        <input value={t.banner.image} onChange={(e) => setBanner({ image: e.target.value })} className={CMS_INPUT} />
                      </CmsField>
                      <CmsField label="Tiêu đề">
                        <input maxLength={120} value={t.banner.title} onChange={(e) => setBanner({ title: e.target.value })} className={CMS_INPUT} />
                      </CmsField>
                      <CmsField label="Mô tả ngắn">
                        <input maxLength={300} value={t.banner.subtitle} onChange={(e) => setBanner({ subtitle: e.target.value })} className={CMS_INPUT} />
                      </CmsField>
                      <CmsField label="Chữ trên nút">
                        <input maxLength={40} value={t.banner.ctaLabel} onChange={(e) => setBanner({ ctaLabel: e.target.value })} className={CMS_INPUT} />
                      </CmsField>
                      <CmsField label="Link của nút" hint="Ví dụ: /products">
                        <input value={t.banner.ctaLink} onChange={(e) => setBanner({ ctaLink: e.target.value })} className={CMS_INPUT} />
                      </CmsField>
                    </div>
                  </div>

                  <div className="grid gap-3 border-t border-[var(--admin-border-soft)] pt-4">
                    <h3 className="m-0 text-[16px] font-semibold">Hiệu ứng</h3>
                    <label className="flex items-center gap-2.5 text-[15px]">
                      <input type="checkbox" checked={t.effect.enabled} onChange={(e) => setEffect({ enabled: e.target.checked })} className="accent-[var(--admin-primary)]" />
                      Bật hiệu ứng
                    </label>
                    <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                      <CmsField label="Kiểu">
                        <select value={t.effect.type} onChange={(e) => setEffect({ type: e.target.value as EffectType })} className={CMS_INPUT}>
                          {(Object.keys(EFFECT_LABELS) as EffectType[]).map((k) => (
                            <option key={k} value={k}>
                              {EFFECT_LABELS[k]}
                            </option>
                          ))}
                        </select>
                      </CmsField>
                      <CmsField label={`Mật độ: ${t.effect.intensity}%`}>
                        <input type="range" min={0} max={100} step={5} value={t.effect.intensity} onChange={(e) => setEffect({ intensity: Number(e.target.value) })} className="accent-[var(--admin-primary)]" />
                      </CmsField>
                    </div>
                  </div>
                </div>
              </details>
            </CmsCard>
          </div>
        ) : null}
      </AdminLayout>
    </AdminGuard>
  )
}
