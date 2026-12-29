'use client'

import { useEffect, useState } from 'react'
import { toast } from 'sonner'
import { AdminGuard } from '@/components/admin/AdminGuard'
import { AdminLayout } from '@/components/admin/AdminLayout'
import { CmsCard, CmsSwitchRow } from '@/components/admin/cms'
import { adminGet, adminPutResult } from '@/lib/admin-api'
import { CRAFT_STEPS } from '@/lib/content-data'
import { DEFAULT_HOME_CONFIG, HOME_CONFIG_KEY, parseHomeConfig, type HomeConfig } from '@/lib/home-config'

// Shows or hides the optional blocks of the home page. Saved in the settings key `home_config`.
export default function AdminHomePage() {
  const [config, setConfig] = useState<HomeConfig>(DEFAULT_HOME_CONFIG)
  const [state, setState] = useState<'loading' | 'ready' | 'failed'>('loading')
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    adminGet<Record<string, string>>('/settings').then((settings) => {
      if (settings) setConfig(parseHomeConfig(settings[HOME_CONFIG_KEY]))
      setState(settings ? 'ready' : 'failed')
    })
  }, [])

  const set = (key: keyof HomeConfig) => (next: boolean) => setConfig((c) => ({ ...c, [key]: next }))

  async function save() {
    setSaving(true)
    const result = await adminPutResult('/settings', { [HOME_CONFIG_KEY]: JSON.stringify(config) })
    setSaving(false)
    if ('error' in result) toast.error(`Chưa lưu được: ${result.error}`)
    else toast.success('Đã lưu')
  }

  return (
    <AdminGuard>
      <AdminLayout
        title="Trang chủ"
        subtitle="Nội dung hiển thị trên trang chủ"
        save={{ viewHref: '/', viewLabel: 'Xem trang chủ', saving, disabled: state !== 'ready', onSave: save }}
      >
        <div className="max-w-[860px]">
          {state === 'loading' ? <p>Đang tải…</p> : null}
          {state === 'failed' ? <p role="alert">Không tải được cài đặt. Vui lòng tải lại trang.</p> : null}
          {state === 'ready' ? (
            <CmsCard title="Nội dung">
              <CmsSwitchRow first title="Chọn kích thước tranh" sub="Gợi ý theo chiều ngang tường" on={config.sizePicker} onChange={set('sizePicker')} />
              <CmsSwitchRow title="Ảnh khách hàng" sub="Quản lý ở mục Ảnh khách hàng" on={config.customerPhotos} onChange={set('customerPhotos')} />
              <CmsSwitchRow title="Quy trình chế tác" sub={`${CRAFT_STEPS.length} công đoạn`} on={config.craftSteps} onChange={set('craftSteps')} />
            </CmsCard>
          ) : null}
        </div>
      </AdminLayout>
    </AdminGuard>
  )
}
