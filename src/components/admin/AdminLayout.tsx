'use client'

import { Toaster } from 'sonner'
import { AdminFrame } from './AdminFrame'
import { CMS_BTN, CMS_BTN_PRIMARY } from './cms'

export interface SaveBarProps {
  /** Page opened in a new tab by the left button. */
  viewHref?: string
  viewLabel?: string
  saving: boolean
  disabled?: boolean
  /** Save handler, or the id of the form that the button submits. */
  onSave?: () => void
  form?: string
}

interface AdminLayoutProps {
  title: string
  subtitle?: string
  children: React.ReactNode
  mobileHideSidebar?: boolean
  actions?: React.ReactNode
  /** Link above the title, back to the list. */
  back?: { label: string; href: string }
  /** Save button: in the header on desktop, in a fixed bottom bar on phone and tablet. */
  save?: SaveBarProps
}

function SaveButtons({ viewHref, viewLabel = 'Xem trước', saving, disabled, onSave, form }: SaveBarProps) {
  return (
    <>
      {viewHref ? (
        <a href={viewHref} target="_blank" rel="noreferrer" className={CMS_BTN}>
          {viewLabel}
        </a>
      ) : null}
      <button type={form ? 'submit' : 'button'} form={form} onClick={onSave} disabled={saving || disabled} aria-busy={saving} className={CMS_BTN_PRIMARY}>
        {saving ? 'Đang lưu…' : 'Lưu'}
      </button>
    </>
  )
}

export function AdminLayout({ title, subtitle, children, mobileHideSidebar = false, actions, back, save }: AdminLayoutProps) {
  return (
    <>
      <AdminFrame
        title={title}
        subtitle={subtitle}
        mobileHideSidebar={mobileHideSidebar}
        back={back}
        actions={
          save ? (
            <div className="hidden gap-2 lg:flex">
              <SaveButtons {...save} />
            </div>
          ) : (
            actions
          )
        }
      >
        {children}
        {save ? (
          <>
            <div aria-hidden="true" className="h-20 lg:hidden" />
            <div className="fixed inset-x-0 bottom-0 z-30 flex gap-2 border-t border-[var(--admin-border)] bg-[var(--admin-surface)] px-3 pt-2.5 pb-[calc(12px+env(safe-area-inset-bottom,0px))] *:flex-1 lg:hidden">
              <SaveButtons {...save} />
            </div>
          </>
        ) : null}
      </AdminFrame>
      <Toaster position="bottom-right" richColors closeButton offset={{ bottom: 88 }} mobileOffset={{ bottom: 88 }} />
    </>
  )
}
