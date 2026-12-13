'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import { adminCall } from '@/lib/admin-api'
import { TIKTOK_SYNC_COPY as copy, type SyncJob, type SyncStatus } from '@/lib/tiktok-sync'

type Loaded = { state: 'loading' } | { state: 'error' } | { state: 'ready'; status: SyncStatus }
type ActionKey = keyof typeof copy.actions
type Outcome = { ok: boolean; text: string }
type Tone = 'ok' | 'bad' | 'warn' | 'info' | 'plain' | 'muted'

const TONES: Record<Tone, { bg: string; fg: string }> = {
  ok: { bg: 'var(--admin-ok-bg)', fg: 'var(--admin-ok)' },
  bad: { bg: '#fee2e2', fg: 'var(--admin-danger)' },
  warn: { bg: 'var(--admin-warn-bg)', fg: 'var(--admin-warn)' },
  info: { bg: 'var(--admin-info-bg)', fg: 'var(--admin-info)' },
  plain: { bg: 'transparent', fg: 'var(--admin-ink)' },
  muted: { bg: 'transparent', fg: 'var(--admin-muted)' },
}

const page: React.CSSProperties = { width: '100%' }

const card: React.CSSProperties = {
  background: 'var(--admin-surface)',
  border: '1px solid var(--admin-border)',
  borderRadius: 12,
  padding: '18px 20px',
  marginBottom: 16,
}

const heading: React.CSSProperties = { margin: '0 0 8px', fontSize: 16, fontWeight: 700 }

const baseButton: React.CSSProperties = {
  width: '100%',
  borderRadius: 8,
  padding: '10px 14px',
  fontSize: 14,
  fontWeight: 600,
  textAlign: 'center',
  minHeight: 42,
}

const secondaryButton: React.CSSProperties = {
  ...baseButton,
  background: '#fff',
  color: 'var(--admin-ink)',
  border: '1px solid var(--admin-border-strong)',
}

const primaryButton: React.CSSProperties = {
  ...baseButton,
  background: 'var(--admin-primary)',
  color: '#fff',
  border: '1px solid var(--admin-primary)',
}

const dangerButton: React.CSSProperties = {
  ...baseButton,
  background: '#fff',
  color: 'var(--admin-danger)',
  border: '1px solid #fca5a5',
}

function formatTime(value?: string) {
  if (!value) return '—'
  const d = new Date(value)
  return Number.isNaN(d.getTime()) ? value : d.toLocaleString('vi-VN')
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
      ? { ok: true, text: 'Đăng ký còn hiệu lực.' }
      : { ok: false, text: `Đăng ký KHÔNG còn hiệu lực. ${res.data.subscription_error ?? ''}`.trim() }
  }

  if (loaded.state === 'loading') {
    return <p style={{ color: 'var(--admin-muted)' }}>{copy.working}</p>
  }
  if (loaded.state === 'error') {
    return (
      <div style={{ ...card, ...page }}>
        <p role="alert" style={{ color: 'var(--admin-danger)', marginTop: 0 }}>
          {copy.loadError}
        </p>
        <button type="button" style={{ ...secondaryButton, width: 'auto', cursor: 'pointer' }} onClick={() => void loadStatus()}>
          {copy.refresh}
        </button>
      </div>
    )
  }

  const st = loaded.status
  const job = st.job
  const disabled = busy !== null || running
  const jobDone = Boolean(job.state) && job.state !== 'running'

  const yesNo = (value: boolean | undefined, noTone: Tone): [string, Tone] =>
    value === undefined ? ['—', 'muted'] : value ? [copy.yes, 'ok'] : [copy.no, noTone]
  const errorValue = (text?: string): [string, Tone] => (text ? [text, 'bad'] : [copy.noError, 'ok'])

  const rows: [string, string, Tone][] = [
    [copy.rows.app, ...yesNo(st.app_configured, 'bad')],
    [copy.rows.connected, ...yesNo(st.connected, 'warn')],
    [copy.rows.authorizedAt, formatTime(st.authorized_at), 'plain'],
    [copy.rows.subscribed, ...yesNo(st.subscribed, 'warn')],
    [copy.rows.subscriptionChecked, formatTime(st.subscription_checked_at), 'plain'],
    [copy.rows.subscriptionError, ...errorValue(st.subscription_error)],
    [copy.rows.job, ...jobState(job, running)],
  ]
  const techRows: [string, string][] = [
    [copy.rows.subscriptionId, st.subscription_id || '—'],
    [copy.rows.formId, st.form_page_id || '—'],
    [copy.rows.libraryId, st.library_id || '—'],
  ]
  if (jobDone) {
    rows.push(
      [copy.rows.libraryFound, ...yesNo(job.library_found, 'bad')],
      [copy.rows.libraries, count(job.libraries), job.libraries === undefined ? 'muted' : 'plain'],
      [copy.rows.leadsInFile, count(job.leads_in_file), job.leads_in_file === undefined ? 'muted' : 'plain'],
      [copy.rows.inserted, count(job.inserted), job.inserted === undefined ? 'muted' : 'plain'],
      [copy.rows.completed, count(job.completed), job.completed === undefined ? 'muted' : 'plain'],
      [copy.rows.jobError, ...errorValue(job.error)]
    )
  }

  const connect_ = copy.actions.connect

  return (
    <div data-testid="tiktok-sync" style={page}>
      <section style={card} aria-labelledby="tt-status">
        <h2 id="tt-status" style={heading}>
          {copy.statusTitle}
        </h2>
        <dl data-testid="tiktok-sync-status" style={{ margin: 0 }}>
          {rows.map(([label, value, tone], i) => (
            <div
              key={label}
              style={{
                display: 'grid',
                gridTemplateColumns: 'minmax(180px, 40%) minmax(0, 1fr)',
                gap: 16,
                alignItems: 'center',
                padding: '10px 0',
                borderTop: i === 0 ? 'none' : '1px solid var(--admin-border-soft)',
              }}
            >
              <dt style={{ color: 'var(--admin-ink-2)', fontSize: 14 }}>{label}</dt>
              <dd style={{ margin: 0, overflowWrap: 'anywhere' }}>
                <Value text={value} tone={tone} />
              </dd>
            </div>
          ))}
        </dl>
        <details style={{ marginTop: 12 }} data-testid="tiktok-sync-tech">
          <summary style={{ cursor: 'pointer', fontSize: 14, color: 'var(--admin-muted)' }}>
            {copy.techTitle} <span style={{ fontWeight: 400 }}>· {copy.techHint}</span>
          </summary>
          <dl style={{ margin: '8px 0 0' }}>
            {techRows.map(([label, value]) => (
              <div
                key={label}
                style={{ display: 'grid', gridTemplateColumns: 'minmax(180px, 40%) minmax(0, 1fr)', gap: 16, padding: '6px 0' }}
              >
                <dt style={{ color: 'var(--admin-muted)', fontSize: 13 }}>{label}</dt>
                <dd style={{ margin: 0, fontSize: 13, overflowWrap: 'anywhere' }}>{value}</dd>
              </div>
            ))}
          </dl>
        </details>
        <button
          type="button"
          style={{ ...secondaryButton, width: 'auto', marginTop: 12, cursor: 'pointer' }}
          onClick={() => void loadStatus()}
        >
          {copy.refresh}
        </button>
      </section>

      <section style={card} aria-labelledby="tt-actions">
        <h2 id="tt-actions" style={heading}>
          {copy.actionsTitle}
        </h2>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: 16 }}>
          <Action
            label={st.connected ? connect_.reconnectLabel : connect_.label}
            hint={st.connected ? connect_.reconnectHint : connect_.hint}
            busy={busy === 'connect'}
            disabled={disabled || !st.app_configured}
            style={st.connected ? secondaryButton : primaryButton}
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
            style={dangerButton}
            onClick={() => void run('mockDelete', simple('DELETE', '/tiktok/mock-lead', 'Đã xóa khách thử ở TikTok.'))}
          />
          {confirmImport ? (
            <div>
              <p style={{ margin: '0 0 8px', color: 'var(--admin-warn)', fontSize: 13 }}>
                {copy.actions.importLeads.warn}
              </p>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
                <button
                  type="button"
                  style={{ ...primaryButton, cursor: 'pointer' }}
                  disabled={disabled}
                  onClick={() => void run('importLeads', simple('POST', '/tiktok/jobs/import', copy.jobRunning))}
                >
                  {copy.actions.importLeads.confirm}
                </button>
                <button type="button" style={{ ...secondaryButton, cursor: 'pointer' }} onClick={() => setConfirmImport(false)}>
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
        <h2 id="tt-result" style={heading}>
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

function jobState(job: SyncJob, running: boolean): [string, Tone] {
  if (running) return [copy.jobRunning, 'info']
  if (!job.state) return ['—', 'muted']
  const kind = copy.jobKinds[job.kind] ?? job.kind
  const state = copy.jobStates[job.state] ?? job.state
  return [`${kind}: ${state}`, job.state === 'failed' ? 'bad' : 'ok']
}

// A coloured pill for yes/no and error values; plain text for everything else.
function Value({ text, tone }: { text: string; tone: Tone }) {
  const t = TONES[tone]
  const pill = tone === 'ok' || tone === 'bad' || tone === 'warn' || tone === 'info'
  return (
    <span
      style={{
        display: 'inline-block',
        background: t.bg,
        color: t.fg,
        fontWeight: 600,
        fontSize: 14,
        padding: pill ? '2px 10px' : 0,
        borderRadius: 999,
      }}
    >
      {text}
    </span>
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
        style={{ ...(style ?? secondaryButton), opacity: disabled ? 0.55 : 1, cursor: disabled ? 'not-allowed' : 'pointer' }}
      >
        {busy ? copy.working : label}
      </button>
      <p style={{ margin: '6px 0 0', color: 'var(--admin-muted)', fontSize: 12, lineHeight: 1.4 }}>{hint}</p>
    </div>
  )
}
