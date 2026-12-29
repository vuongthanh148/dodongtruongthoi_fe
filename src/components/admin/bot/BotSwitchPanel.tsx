'use client'

import { useCallback, useEffect, useState } from 'react'
import { toast } from 'sonner'
import { CMS_BTN, CMS_BTN_PRIMARY, CmsCard } from '@/components/admin/cms'
import { adminCall, adminPutResult } from '@/lib/admin-api'
import { BOT_COPY as copy, formatWhen, lastChange, type BotSwitch, type BotSwitchLog } from '@/lib/admin-bot'

// Another admin may flip the switch: the page follows without a reload.
const REFRESH_MS = 15_000

// The state shown always comes from the server: after a click it changes only when the server has saved it.
export function BotSwitchPanel() {
  const [rows, setRows] = useState<BotSwitch[] | null>(null)
  const [failed, setFailed] = useState(false)
  const [log, setLog] = useState<BotSwitchLog[] | null | 'error'>(null)

  const load = useCallback(async () => {
    const [state, history] = await Promise.all([
      adminCall<BotSwitch[]>('GET', '/bot-switches'),
      adminCall<BotSwitchLog[]>('GET', '/audit-log?entity_type=bot&limit=10'),
    ])
    setFailed('error' in state)
    if ('data' in state) setRows(state.data)
    setLog('data' in history ? history.data : 'error')
  }, [])

  useEffect(() => {
    const first = setTimeout(load, 0)
    const timer = setInterval(() => {
      if (document.visibilityState === 'visible') void load()
    }, REFRESH_MS)
    return () => {
      clearTimeout(first)
      clearInterval(timer)
    }
  }, [load])

  const saved = (row: BotSwitch) => {
    setRows((all) => all?.map((r) => (r.page_slug === row.page_slug ? row : r)) ?? null)
    void load()
  }

  return (
    <div className="grid max-w-[720px] gap-4">
      {failed ? (
        <div role="alert" className="flex flex-wrap items-center justify-between gap-3 rounded-lg bg-[var(--admin-warn-bg)] px-4 py-2 text-[15px] text-[var(--admin-ink)]">
          {copy.loadError}
          <button type="button" className={CMS_BTN} onClick={() => void load()}>
            {copy.retry}
          </button>
        </div>
      ) : null}
      {!rows && !failed ? <p className="m-0 text-[15px] text-[var(--admin-muted)]">{copy.loading}</p> : null}
      {/* A state that could not be read again is not shown as if it were current. */}
      {!failed ? rows?.map((row) => <PageSwitch key={row.page_slug} row={row} onSaved={saved} />) : null}

      <CmsCard title={copy.notesTitle}>
        <ul className="m-0 grid list-disc gap-1.5 pl-5 text-[15px] leading-normal text-[var(--admin-ink-2)]">
          {copy.notes.map((note) => (
            <li key={note}>{note}</li>
          ))}
        </ul>
      </CmsCard>

      <CmsCard title={copy.historyTitle}>
        {log === null ? (
          <p className="m-0 text-[15px] text-[var(--admin-muted)]">{copy.loading}</p>
        ) : log === 'error' ? (
          <p className="m-0 text-[15px] text-[var(--admin-danger)]">{copy.historyError}</p>
        ) : log.length === 0 ? (
          <p className="m-0 text-[15px] text-[var(--admin-muted)]">{copy.historyEmpty}</p>
        ) : (
          <ul className="m-0 grid list-none gap-0 p-0 text-[15px] text-[var(--admin-ink)]">
            {log.map((entry) => (
              <li key={entry.id} className="flex flex-wrap justify-between gap-x-4 border-t border-[var(--admin-border-soft)] py-2 first:border-t-0">
                <span>
                  {rows?.find((r) => r.page_slug === entry.entity_id)?.name ?? entry.entity_id}: {entry.after?.bot === 'tắt' ? 'tắt' : 'bật'} bởi {entry.actor}
                </span>
                <span className="text-[var(--admin-muted)]">{formatWhen(entry.created_at)}</span>
              </li>
            ))}
          </ul>
        )}
      </CmsCard>
    </div>
  )
}

function PageSwitch({ row, onSaved }: { row: BotSwitch; onSaved: (row: BotSwitch) => void }) {
  // The state the admin asked for. When it is reached some other way, the question goes away by itself.
  const [asked, setAsked] = useState<boolean | null>(null)
  const [saving, setSaving] = useState(false)
  const confirming = asked !== null && asked !== row.enabled

  async function save(enabled: boolean) {
    setSaving(true)
    const result = await adminPutResult<BotSwitch>(`/bot-switches/${row.page_slug}`, { enabled })
    setSaving(false)
    setAsked(null)
    if ('error' in result) {
      toast.error(copy.saveError)
      return
    }
    toast.success(result.data.enabled ? copy.savedOn : copy.savedOff)
    onSaved(result.data)
  }

  return (
    <CmsCard title={row.name}>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="min-w-0 flex-[1_1_260px]" aria-live="polite">
          <span
            data-testid="bot-state"
            className={`inline-flex items-center gap-2 rounded-full px-3.5 py-1 text-[17px] font-semibold ${
              row.enabled ? 'bg-[var(--admin-ok-bg)] text-[var(--admin-ok)]' : 'bg-[var(--admin-warn-bg)] text-[var(--admin-warn)]'
            }`}
          >
            <span aria-hidden="true" className={`h-2.5 w-2.5 rounded-full ${row.enabled ? 'bg-current' : 'border-2 border-current'}`} />
            {row.enabled ? copy.on : copy.off}
          </span>
          <p className="m-0 mt-2 text-[15px] leading-normal text-[var(--admin-ink)]">{row.enabled ? copy.onHint : copy.offHint}</p>
          <p className="m-0 mt-0.5 text-[14px] leading-normal text-[var(--admin-muted)]">{lastChange(row) ?? copy.neverChanged}</p>
        </div>
        {!confirming ? (
          <button type="button" className={row.enabled ? CMS_BTN : CMS_BTN_PRIMARY} onClick={() => setAsked(!row.enabled)}>
            {row.enabled ? copy.turnOff : copy.turnOn}
          </button>
        ) : null}
      </div>
      {confirming ? (
        <div role="group" aria-label={row.enabled ? copy.turnOff : copy.turnOn} className="grid gap-3 rounded-md bg-[var(--admin-bg)] p-3.5">
          <p className="m-0 text-[15px] leading-normal text-[var(--admin-ink)]">{row.enabled ? copy.confirmOff : copy.confirmOn}</p>
          <div className="flex flex-wrap gap-2">
            <button type="button" autoFocus className={CMS_BTN_PRIMARY} disabled={saving} aria-busy={saving} onClick={() => void save(!row.enabled)}>
              {saving ? copy.saving : row.enabled ? copy.confirmOffYes : copy.confirmOnYes}
            </button>
            <button type="button" className={CMS_BTN} disabled={saving} onClick={() => setAsked(null)}>
              {copy.cancel}
            </button>
          </div>
        </div>
      ) : null}
    </CmsCard>
  )
}
