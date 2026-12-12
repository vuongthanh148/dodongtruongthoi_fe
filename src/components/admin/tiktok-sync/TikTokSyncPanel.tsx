'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import { adminCall } from '@/lib/admin-api'
import { TIKTOK_SYNC_COPY as copy, type SyncJob, type SyncStatus } from '@/lib/tiktok-sync'

type Loaded = { state: 'loading' } | { state: 'error' } | { state: 'ready'; status: SyncStatus }
type ActionKey = keyof typeof copy.actions
type Outcome = { ok: boolean; text: string }

const card: React.CSSProperties = {
  background: 'var(--admin-surface)',
  border: '1px solid var(--admin-border)',
  borderRadius: 12,
  padding: 20,
  marginBottom: 16,
}

const button: React.CSSProperties = {
  background: '#fff',
  color: 'var(--admin-ink)',
  border: '1px solid var(--admin-border-strong)',
  borderRadius: 8,
  padding: '10px 14px',
  fontSize: 14,
  fontWeight: 600,
  textAlign: 'left',
}

const primaryButton: React.CSSProperties = {
  ...button,
  background: 'var(--admin-primary)',
  color: '#fff',
  border: '1px solid var(--admin-primary)',
}

function formatTime(value?: string) {
  if (!value) return '—'
  const d = new Date(value)
  return Number.isNaN(d.getTime()) ? value : d.toLocaleString('vi-VN')
}

function jobSummary(job: SyncJob): string {
  if (!job.state) return '—'
  const kind = copy.jobKinds[job.kind] ?? job.kind
  return `${kind}: ${copy.jobStates[job.state] ?? job.state}`
}

function yesNo(value: boolean | undefined) {
  if (value === undefined) return '—'
  return value ? copy.yes : copy.no
}

function count(value: number | undefined) {
  return value === undefined ? '—' : String(value)
}

export function TikTokSyncPanel() {
  const [loaded, setLoaded] = useState<Loaded>({ state: 'loading' })
  const [busy, setBusy] = useState<ActionKey | null>(null)
  const [confirmImport, setConfirmImport] = useState(false)
  const [result, setResult] = useState<{ action: string; outcome: Outcome } | null>(null)
  const mounted = useRef(true)

  const loadStatus = useCallback(async () => {
    const res = await adminCall<SyncStatus>('GET', '/tiktok/status')
    if (!mounted.current) return
    if ('error' in res) {
      setLoaded((prev) => (prev.state === 'ready' ? prev : { state: 'error' }))
      return
    }
    setLoaded({ state: 'ready', status: res.data })
  }, [])

  useEffect(() => {
    mounted.current = true
    ;(async () => {
      await loadStatus()
    })()
    return () => {
      mounted.current = false
    }
  }, [loadStatus])

  // While a background job runs, refresh every 3 seconds until it ends.
  const running = loaded.state === 'ready' && loaded.status.job.state === 'running'
  useEffect(() => {
    if (!running) return
    const timer = setInterval(() => {
      void loadStatus()
    }, 3000)
    return () => clearInterval(timer)
  }, [running, loadStatus])

  async function run(key: ActionKey, action: () => Promise<Outcome>) {
    setBusy(key)
    setConfirmImport(false)
    const outcome = await action()
    if (mounted.current) {
      setResult({ action: copy.actions[key].label, outcome })
      setBusy(null)
    }
    await loadStatus()
  }

  async function connect() {
    setBusy('connect')
    const res = await adminCall<{ authorize_url: string }>('GET', '/tiktok/authorize-url')
    if ('error' in res) {
      setResult({ action: copy.actions.connect.label, outcome: { ok: false, text: res.error } })
      setBusy(null)
      return
    }
    // Same tab: after consent TikTok sends the browser to the API callback page.
    window.location.href = res.data.authorize_url
  }

  const simple = (method: 'POST' | 'DELETE', path: string, okText: string) => async (): Promise<Outcome> => {
    const res = await adminCall<unknown>(method, path)
    return 'error' in res ? { ok: false, text: res.error } : { ok: true, text: okText }
  }

  const subscribeCall = async (): Promise<Outcome> => {
    const res = await adminCall<{ subscription_id?: string }>('POST', '/tiktok/subscription')
    if ('error' in res) return { ok: false, text: res.error }
    return { ok: true, text: `Đã đăng ký. Mã đăng ký: ${res.data.subscription_id ?? '—'}` }
  }

  const healthCall = async (): Promise<Outcome> => {
    const res = await adminCall<SyncStatus>('POST', '/tiktok/health-check')
    if ('error' in res) return { ok: false, text: res.error }
    return res.data.subscribed
      ? { ok: true, text: 'Đăng ký còn hiệu lực (subscribed = Có).' }
      : { ok: false, text: `Đăng ký KHÔNG còn hiệu lực. ${res.data.subscription_error ?? ''}`.trim() }
  }

  if (loaded.state === 'loading') {
    return <p style={{ color: 'var(--admin-muted)' }}>{copy.working}</p>
  }
  if (loaded.state === 'error') {
    return (
      <div style={card}>
        <p role="alert" style={{ color: 'var(--admin-danger)', marginTop: 0 }}>
          {copy.loadError}
        </p>
        <button type="button" style={button} onClick={() => void loadStatus()}>
          {copy.refresh}
        </button>
      </div>
    )
  }

  const st = loaded.status
  const job = st.job
  const disabled = busy !== null || running
  const rows: [string, string][] = [
    [copy.rows.app, yesNo(st.app_configured)],
    [copy.rows.connected, yesNo(st.connected)],
    [copy.rows.authorizedAt, formatTime(st.authorized_at)],
    [copy.rows.subscribed, yesNo(st.subscribed)],
    [copy.rows.subscriptionId, st.subscription_id || '—'],
    [copy.rows.subscriptionChecked, formatTime(st.subscription_checked_at)],
    [copy.rows.subscriptionError, st.subscription_error || '—'],
    [copy.rows.form, `${st.form_page_id} / ${st.library_id}`],
    [copy.rows.job, running ? copy.jobRunning : jobSummary(job)],
  ]
  if (job.state && job.state !== 'running') {
    rows.push(
      [copy.rows.libraryFound, yesNo(job.library_found)],
      [copy.rows.libraries, count(job.libraries)],
      [copy.rows.leadsInFile, count(job.leads_in_file)],
      [copy.rows.inserted, count(job.inserted)],
      [copy.rows.completed, count(job.completed)],
      [copy.rows.jobError, job.error || '—']
    )
  }

  return (
    <div data-testid="tiktok-sync">
      <section style={card} aria-labelledby="tt-status">
        <h2 id="tt-status" style={{ marginTop: 0, fontSize: 16 }}>
          {copy.statusTitle}
        </h2>
        <dl
          data-testid="tiktok-sync-status"
          style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr) minmax(0, 1fr)', gap: '8px 16px', margin: 0 }}
        >
          {rows.map(([label, value]) => (
            <div key={label} style={{ display: 'contents' }}>
              <dt style={{ color: 'var(--admin-muted)', fontSize: 13 }}>{label}</dt>
              <dd style={{ margin: 0, fontWeight: 600, overflowWrap: 'anywhere' }}>{value}</dd>
            </div>
          ))}
        </dl>
        <button type="button" style={{ ...button, marginTop: 14, cursor: 'pointer' }} onClick={() => void loadStatus()}>
          {copy.refresh}
        </button>
      </section>

      <section style={card} aria-labelledby="tt-actions">
        <h2 id="tt-actions" style={{ marginTop: 0, fontSize: 16 }}>
          {copy.actionsTitle}
        </h2>
        <div style={{ display: 'grid', gap: 12 }}>
          <Action
            label={copy.actions.connect.label}
            hint={copy.actions.connect.hint}
            busy={busy === 'connect'}
            disabled={disabled || !st.app_configured}
            style={primaryButton}
            onClick={() => void connect()}
          />
          <Action
            label={copy.actions.check.label}
            hint={copy.actions.check.hint}
            busy={busy === 'check'}
            disabled={disabled || !st.connected}
            onClick={() => void run('check', simple('POST', '/tiktok/jobs/check', copy.jobRunning))}
          />
          <Action
            label={copy.actions.subscribe.label}
            hint={copy.actions.subscribe.hint}
            busy={busy === 'subscribe'}
            disabled={disabled || !st.connected}
            onClick={() => void run('subscribe', subscribeCall)}
          />
          <Action
            label={copy.actions.health.label}
            hint={copy.actions.health.hint}
            busy={busy === 'health'}
            disabled={disabled || !st.connected}
            onClick={() => void run('health', healthCall)}
          />
          <Action
            label={copy.actions.mockCreate.label}
            hint={copy.actions.mockCreate.hint}
            busy={busy === 'mockCreate'}
            disabled={disabled || !st.connected}
            onClick={() => void run('mockCreate', simple('POST', '/tiktok/mock-lead', 'Đã tạo khách thử ở TikTok.'))}
          />
          <Action
            label={copy.actions.mockDelete.label}
            hint={copy.actions.mockDelete.hint}
            busy={busy === 'mockDelete'}
            disabled={disabled || !st.connected}
            onClick={() => void run('mockDelete', simple('DELETE', '/tiktok/mock-lead', 'Đã xóa khách thử ở TikTok.'))}
          />
          {confirmImport ? (
            <div>
              <p style={{ margin: '0 0 8px', color: 'var(--admin-warn)', fontSize: 13 }}>
                {copy.actions.importLeads.warn}
              </p>
              <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                <button
                  type="button"
                  style={{ ...primaryButton, cursor: 'pointer' }}
                  disabled={disabled}
                  onClick={() => void run('importLeads', simple('POST', '/tiktok/jobs/import', copy.jobRunning))}
                >
                  {copy.actions.importLeads.confirm}
                </button>
                <button type="button" style={{ ...button, cursor: 'pointer' }} onClick={() => setConfirmImport(false)}>
                  {copy.actions.importLeads.cancel}
                </button>
              </div>
            </div>
          ) : (
            <Action
              label={copy.actions.importLeads.label}
              hint={copy.actions.importLeads.hint}
              busy={busy === 'importLeads'}
              disabled={disabled || !st.connected}
              onClick={() => setConfirmImport(true)}
            />
          )}
        </div>
      </section>

      <section style={card} aria-labelledby="tt-result">
        <h2 id="tt-result" style={{ marginTop: 0, fontSize: 16 }}>
          {copy.resultTitle}
        </h2>
        <div role="status" aria-live="polite" data-testid="tiktok-sync-result">
          {result ? (
            <p
              style={{
                margin: 0,
                color: result.outcome.ok ? 'var(--admin-ok)' : 'var(--admin-danger)',
                fontWeight: 600,
              }}
            >
              {result.action}: {result.outcome.ok ? 'OK' : 'LỖI'} — {result.outcome.text}
            </p>
          ) : (
            <p style={{ margin: 0, color: 'var(--admin-muted)' }}>{copy.noResult}</p>
          )}
        </div>
      </section>
    </div>
  )
}

function Action({
  label,
  hint,
  busy,
  disabled,
  onClick,
  style,
}: {
  label: string
  hint: string
  busy: boolean
  disabled: boolean
  onClick: () => void
  style?: React.CSSProperties
}) {
  return (
    <div>
      <button
        type="button"
        onClick={onClick}
        disabled={disabled}
        style={{ ...(style ?? button), opacity: disabled ? 0.55 : 1, cursor: disabled ? 'not-allowed' : 'pointer' }}
      >
        {busy ? copy.working : label}
      </button>
      <p style={{ margin: '4px 0 0', color: 'var(--admin-muted)', fontSize: 12 }}>{hint}</p>
    </div>
  )
}
