'use client'

import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import {
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Copy,
  Phone,
  Search,
  Trash2,
} from 'lucide-react'
import { toast } from 'sonner'
import { adminDelete, adminGet, adminPutResult } from '@/lib/admin-api'
import {
  LEAD_STATUSES,
  TIKTOK_LEADS_COPY as copy,
  formatDateTime,
  formatDateTimeFull,
  leadTime,
  needsAdvice,
  sourceLabel,
  sourceTag,
  timeAgo,
  wasImportedLater,
  waitingDays,
  zaloHref,
  type LeadStatus,
  type TikTokLead,
  type TikTokLeadDetail,
} from '@/lib/tiktok-leads'

const PAGE_SIZE = 25
const FETCH_LIMIT = 500

type Tab = LeadStatus | 'all'
type Range = 'all' | 'today' | 'week'
type LoadState = 'loading' | 'error' | 'ready'

const STATUS_STYLE: Record<LeadStatus, { bg: string; fg: string }> = {
  new: { bg: 'var(--admin-warn-bg)', fg: 'var(--admin-warn)' },
  consulted: { bg: 'var(--admin-info-bg)', fg: 'var(--admin-info)' },
  ordered: { bg: 'var(--admin-ok-bg)', fg: 'var(--admin-ok)' },
  declined: { bg: 'var(--admin-neutral-bg)', fg: 'var(--admin-ink-2)' },
}

const outlineButton: React.CSSProperties = {
  background: '#fff',
  color: 'var(--admin-ink)',
  border: '1px solid var(--admin-border)',
  textDecoration: 'none',
  cursor: 'pointer',
}

export function TikTokLeadsList() {
  const [leads, setLeads] = useState<TikTokLead[]>([])
  const [loadState, setLoadState] = useState<LoadState>('loading')
  const [now, setNow] = useState(0)

  const [tab, setTab] = useState<Tab>('new')
  const [search, setSearch] = useState('')
  const [source, setSource] = useState('all')
  const [size, setSize] = useState('all')
  const [range, setRange] = useState<Range>('all')
  const [page, setPage] = useState(1)

  const [busyId, setBusyId] = useState<string | null>(null)
  const [noteEditId, setNoteEditId] = useState<string | null>(null)
  const [noteDraft, setNoteDraft] = useState('')
  const [confirmId, setConfirmId] = useState<string | null>(null)
  const [expandedId, setExpandedId] = useState<string | null>(null)
  const [raw, setRaw] = useState<{ id: string; text: string } | 'loading' | 'error' | null>(null)

  // Starts in 'loading'; only the retry button flips back to it.
  const load = useCallback(async () => {
    const data = await adminGet<TikTokLead[]>(`/tiktok-leads?limit=${FETCH_LIMIT}`)
    if (data === null) {
      setLoadState('error')
      return
    }
    setLeads(Array.isArray(data) ? data : [])
    setNow(Date.now())
    setLoadState('ready')
  }, [])

  useEffect(() => {
    ;(async () => {
      await load()
    })()
  }, [load])

  const counts = useMemo(() => {
    const c: Record<Tab, number> = {
      new: 0,
      consulted: 0,
      ordered: 0,
      declined: 0,
      all: leads.length,
    }
    for (const l of leads) c[l.status] += 1
    return c
  }, [leads])

  const sizeOptions = useMemo(
    () => [...new Set(leads.map((l) => l.size_answer).filter(Boolean))].sort(),
    [leads]
  )
  const sourceOptions = useMemo(
    () => [...new Set(leads.map((l) => l.source).filter(Boolean))].sort(),
    [leads]
  )

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase()
    const qDigits = q.replace(/\D/g, '')
    const since = range === 'today' ? startOfToday(now) : range === 'week' ? now - 7 * 86400000 : 0
    const matching = leads.filter((l) => {
      if (tab !== 'all' && l.status !== tab) return false
      if (source !== 'all' && l.source !== source) return false
      if (size !== 'all' && l.size_answer !== size) return false
      if (since && new Date(leadTime(l)).getTime() < since) return false
      if (!q) return true
      return (
        l.name.toLowerCase().includes(q) ||
        (qDigits !== '' && l.phone.replace(/\D/g, '').includes(qDigits))
      )
    })
    // Longest-waiting lead first where the shop has to call; newest first elsewhere.
    const received = (l: TikTokLead) => new Date(leadTime(l)).getTime()
    return matching.sort((a, b) =>
      tab === 'new' ? received(a) - received(b) : received(b) - received(a)
    )
  }, [leads, tab, search, source, size, range, now])

  const pageCount = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE))
  const safePage = Math.min(page, pageCount)
  const pageStart = (safePage - 1) * PAGE_SIZE
  const rows = filtered.slice(pageStart, pageStart + PAGE_SIZE)

  function replaceLead(next: TikTokLead) {
    setLeads((prev) => prev.map((l) => (l.id === next.id ? next : l)))
  }

  async function save(
    id: string,
    body: { status?: LeadStatus; note?: string },
    okMessage: string
  ): Promise<boolean> {
    setBusyId(id)
    const result = await adminPutResult<TikTokLead>(`/tiktok-leads/${id}`, body)
    setBusyId(null)
    if ('error' in result) {
      toast.error(copy.updateError)
      return false
    }
    replaceLead(result.data)
    toast.success(okMessage)
    return true
  }

  async function saveNote(id: string) {
    if (await save(id, { note: noteDraft }, copy.noteSaved)) setNoteEditId(null)
  }

  async function remove(id: string) {
    setBusyId(id)
    const ok = await adminDelete(`/tiktok-leads/${id}`)
    setBusyId(null)
    setConfirmId(null)
    if (!ok) {
      toast.error(copy.removeError)
      return
    }
    setLeads((prev) => prev.filter((l) => l.id !== id))
    toast.success(copy.removed)
  }

  // Opening a row also loads the lead's raw TikTok payload for its detail panel.
  async function toggleExpand(id: string) {
    if (expandedId === id) {
      setExpandedId(null)
      return
    }
    setExpandedId(id)
    setConfirmId(null)
    setRaw('loading')
    const detail = await adminGet<TikTokLeadDetail>(`/tiktok-leads/${id}`)
    if (detail === null) {
      setRaw('error')
      return
    }
    setRaw({ id, text: JSON.stringify(detail.raw_payload ?? null, null, 2) })
  }

  function startNote(lead: TikTokLead) {
    setNoteEditId(lead.id)
    setNoteDraft(lead.note)
  }

  const shared: RowActions = {
    now,
    busyId,
    noteEditId,
    noteDraft,
    confirmId,
    expandedId,
    raw,
    onStatus: (id, status) => void save(id, { status }, copy.statusChanged),
    onStartNote: startNote,
    onNoteDraft: setNoteDraft,
    onSaveNote: (id) => void saveNote(id),
    onCancelNote: () => setNoteEditId(null),
    onAskRemove: setConfirmId,
    onRemove: (id) => void remove(id),
    onToggleExpand: (id) => void toggleExpand(id),
  }

  return (
    <div className="adm">
      {/* Status tabs */}
      <div
        role="tablist"
        className="adm mb-4 flex gap-0 overflow-x-auto border-b"
        style={{ borderBottomColor: 'var(--admin-border)' }}
      >
        {(['all', ...LEAD_STATUSES] as Tab[]).map((t) => (
          <button
            key={t}
            role="tab"
            aria-selected={tab === t}
            onClick={() => {
              setTab(t)
              setPage(1)
            }}
            className="adm flex h-11 flex-none items-center gap-2 border-b-2 px-3 text-sm font-medium transition-colors"
            style={{
              borderBottomColor: tab === t ? 'var(--admin-primary)' : 'transparent',
              color: tab === t ? 'var(--admin-primary)' : 'var(--admin-ink-2)',
              background: 'transparent',
              cursor: 'pointer',
              marginBottom: -1,
              whiteSpace: 'nowrap',
            }}
          >
            <span>{t === 'all' ? copy.tabAll : copy.status[t]}</span>
            <span
              className="adm inline-flex min-w-5 items-center justify-center rounded-full px-1.5 text-xs font-semibold"
              style={{
                height: 20,
                background: tab === t ? 'var(--admin-primary-subtle)' : 'var(--admin-border-soft)',
                color: tab === t ? 'var(--admin-primary)' : 'var(--admin-ink-2)',
              }}
            >
              {counts[t]}
            </span>
          </button>
        ))}
      </div>

      {/* Search and filters */}
      <div className="adm mb-4 flex flex-col gap-2 md:flex-row md:items-center">
        <label
          className="adm flex h-11 min-w-0 flex-1 items-center gap-2 rounded-md border px-3 md:max-w-[340px]"
          style={{
            borderColor: 'var(--admin-border)',
            background: '#fff',
            color: 'var(--admin-muted)',
          }}
        >
          <Search size={16} aria-hidden />
          <input
            type="text"
            inputMode="search"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value)
              setPage(1)
            }}
            placeholder={copy.searchPlaceholder}
            aria-label={copy.searchPlaceholder}
            className="adm min-w-0 flex-1 bg-transparent text-sm outline-none"
            style={{ color: 'var(--admin-ink)' }}
          />
        </label>
        <div className="adm grid grid-cols-3 gap-2 md:flex">
          <FilterSelect
            label={copy.allSizes}
            value={size}
            onChange={(v) => {
              setSize(v)
              setPage(1)
            }}
            options={sizeOptions.map((s) => [s, s])}
          />
          <FilterSelect
            label={copy.allSources}
            value={source}
            onChange={(v) => {
              setSource(v)
              setPage(1)
            }}
            options={sourceOptions.map((s) => [s, sourceLabel(s)])}
          />
          <FilterSelect
            label={copy.range.all}
            value={range}
            onChange={(v) => {
              setRange(v as Range)
              setPage(1)
            }}
            options={[
              ['today', copy.range.today],
              ['week', copy.range.week],
            ]}
          />
        </div>
      </div>

      {loadState === 'loading' && (
        <div className="adm flex flex-col gap-3">
          <SkeletonCard />
          <SkeletonCard />
          <SkeletonCard />
        </div>
      )}

      {loadState === 'error' && (
        <Panel>
          <div className="adm text-sm font-semibold" style={{ color: 'var(--admin-danger)' }}>
            {copy.loadError}
          </div>
          <div className="adm mt-1 text-sm" style={{ color: 'var(--admin-muted)' }}>
            {copy.loadErrorBody}
          </div>
          <button
            type="button"
            onClick={() => {
              setLoadState('loading')
              void load()
            }}
            className="adm mt-3 h-10 rounded px-4 text-sm font-medium"
            style={{ background: 'var(--admin-primary)', color: '#fff', cursor: 'pointer' }}
          >
            {copy.retry}
          </button>
        </Panel>
      )}

      {loadState === 'ready' && filtered.length === 0 && (
        <Panel center>
          <div className="adm text-sm font-medium" style={{ color: 'var(--admin-ink)' }}>
            {leads.length === 0 ? copy.empty : copy.noMatch}
          </div>
          <div className="adm mt-1 text-sm" style={{ color: 'var(--admin-muted)' }}>
            {leads.length === 0 ? copy.emptyBody : copy.noMatchBody}
          </div>
        </Panel>
      )}

      {loadState === 'ready' && rows.length > 0 && (
        <>
          {/* Phone and tablet: cards */}
          <div className="adm flex flex-col gap-3 xl:hidden">
            {rows.map((lead) => (
              <LeadCard key={lead.id} lead={lead} {...shared} />
            ))}
          </div>

          {/* Desktop: table */}
          <div
            className="adm hidden overflow-hidden rounded-lg border xl:block"
            style={{ borderColor: 'var(--admin-border)', background: 'var(--admin-surface)' }}
          >
            <table className="adm w-full border-collapse text-sm" style={{ tableLayout: 'fixed' }}>
              <colgroup>
                <col style={{ width: 170 }} />
                <col style={{ width: 244 }} />
                <col style={{ width: 150 }} />
                <col style={{ width: 110 }} />
                <col style={{ width: 190 }} />
                <col style={{ width: 150 }} />
                <col />
              </colgroup>
              <thead>
                <tr style={{ background: 'var(--admin-border-soft)', color: 'var(--admin-ink-2)' }}>
                  <Th>{copy.colCustomer}</Th>
                  <Th>{copy.colContact}</Th>
                  <Th>{copy.colCity}</Th>
                  <Th>{copy.colSize}</Th>
                  <Th>{copy.colTime}</Th>
                  <Th>{copy.colStatus}</Th>
                  <Th>{copy.colNote}</Th>
                </tr>
              </thead>
              <tbody>
                {rows.map((lead) => (
                  <LeadTableRow key={lead.id} lead={lead} {...shared} />
                ))}
              </tbody>
            </table>
          </div>

          <div className="adm mt-4 flex items-center justify-between gap-3">
            <span className="adm text-sm tabular-nums" style={{ color: 'var(--admin-muted)' }}>
              {copy.showing(
                pageStart + 1,
                Math.min(pageStart + PAGE_SIZE, filtered.length),
                filtered.length
              )}
            </span>
            {pageCount > 1 && (
              <div className="adm flex items-center gap-2">
                <button
                  type="button"
                  disabled={safePage <= 1}
                  onClick={() => setPage(safePage - 1)}
                  className="adm inline-flex h-10 items-center gap-1 rounded px-3 text-sm font-medium disabled:opacity-40"
                  style={outlineButton}
                >
                  <ChevronLeft size={16} aria-hidden />
                  {copy.prev}
                </button>
                <span className="adm text-sm tabular-nums" style={{ color: 'var(--admin-ink-2)' }}>
                  {safePage} / {pageCount}
                </span>
                <button
                  type="button"
                  disabled={safePage >= pageCount}
                  onClick={() => setPage(safePage + 1)}
                  className="adm inline-flex h-10 items-center gap-1 rounded px-3 text-sm font-medium disabled:opacity-40"
                  style={outlineButton}
                >
                  {copy.next}
                  <ChevronRight size={16} aria-hidden />
                </button>
              </div>
            )}
          </div>
        </>
      )}
    </div>
  )
}

interface RowActions {
  now: number
  busyId: string | null
  noteEditId: string | null
  noteDraft: string
  confirmId: string | null
  expandedId: string | null
  raw: { id: string; text: string } | 'loading' | 'error' | null
  onStatus: (id: string, status: LeadStatus) => void
  onStartNote: (lead: TikTokLead) => void
  onNoteDraft: (value: string) => void
  onSaveNote: (id: string) => void
  onCancelNote: () => void
  onAskRemove: (id: string | null) => void
  onRemove: (id: string) => void
  onToggleExpand: (id: string) => void
}

type RowProps = { lead: TikTokLead } & RowActions

// Phone and tablet: one card per lead.
function LeadCard(props: RowProps) {
  const { lead, now, busyId, expandedId } = props
  const ago = timeAgo(leadTime(lead), now)
  const open = expandedId === lead.id

  return (
    <article
      className="adm rounded-lg border p-4"
      style={{
        borderColor: 'var(--admin-border)',
        background: 'var(--admin-surface)',
        opacity: busyId === lead.id ? 0.6 : 1,
        transition: 'opacity 150ms',
      }}
    >
      <div className="adm flex items-start justify-between gap-3">
        <div className="adm min-w-0">
          <CustomerName lead={lead} large />
          {!lead.unreadable && (
            <div
              className="adm mt-0.5 tabular-nums"
              style={{ fontSize: 16, color: 'var(--admin-ink-2)' }}
            >
              {lead.phone || '—'}
            </div>
          )}
          {lead.city && (
            <div className="adm mt-0.5 text-sm" style={{ color: 'var(--admin-muted)' }}>
              {lead.city}
            </div>
          )}
          <div className="adm mt-1.5">
            <SourceTag source={lead.source} />
          </div>
        </div>
        <StatusSelect lead={lead} onStatus={props.onStatus} disabled={busyId === lead.id} />
      </div>

      <div className="adm mt-3 flex flex-wrap items-center gap-x-3 gap-y-1.5 text-sm">
        <SizeLabel size={lead.size_answer} />
        <span className="tabular-nums" style={{ color: 'var(--admin-muted)' }}>
          {formatDateTime(leadTime(lead))}
          {ago && <>, {ago}</>}
          {wasImportedLater(lead) && <> · {copy.importedAt(formatDateTime(lead.received_at))}</>}
        </span>
        <WaitTag lead={lead} now={now} />
      </div>

      <div
        className="adm mt-3 border-t pt-3"
        style={{ borderTopColor: 'var(--admin-border-soft)' }}
      >
        <NoteBlock {...props} />
      </div>

      {lead.phone && (
        <div className="adm mt-3">
          <ContactButtons lead={lead} card />
        </div>
      )}

      <button
        type="button"
        onClick={() => props.onToggleExpand(lead.id)}
        aria-expanded={open}
        className="adm mt-3 flex h-10 w-full items-center justify-center gap-1.5 rounded text-sm font-medium"
        style={{ ...outlineButton, color: 'var(--admin-ink-2)' }}
      >
        {open ? copy.detailsHide : copy.details}
        <ChevronDown
          size={16}
          aria-hidden
          style={{ transform: open ? 'rotate(180deg)' : undefined, transition: 'transform 150ms' }}
        />
      </button>
      {open && (
        <div className="adm mt-3">
          <DetailPanel {...props} />
        </div>
      )}
    </article>
  )
}

// Desktop: a row plus, when opened, a detail row beneath it. Clicking the row
// (outside its own controls) or the "Chi tiết" link toggles it.
function LeadTableRow(props: RowProps) {
  const { lead, now, busyId, expandedId } = props
  const ago = timeAgo(leadTime(lead), now)
  const open = expandedId === lead.id

  return (
    <>
      <tr
        onClick={(e) => {
          if ((e.target as HTMLElement).closest('a,button,select,textarea,input,label')) return
          props.onToggleExpand(lead.id)
        }}
        style={{
          borderTop: '1px solid var(--admin-border-soft)',
          opacity: busyId === lead.id ? 0.6 : 1,
          cursor: 'pointer',
          background: open ? 'var(--admin-primary-subtle)' : undefined,
        }}
      >
        <td className="adm px-3 py-3.5 align-top" style={{ overflowWrap: 'anywhere' }}>
          <CustomerName lead={lead} large />
          <div className="adm mt-1.5 flex flex-wrap items-center gap-x-2 gap-y-1">
            <SourceTag source={lead.source} />
            <button
              type="button"
              onClick={() => props.onToggleExpand(lead.id)}
              aria-expanded={open}
              className="adm inline-flex items-center gap-0.5 text-xs font-medium"
              style={{
                color: 'var(--admin-primary)',
                background: 'transparent',
                cursor: 'pointer',
                padding: '2px 0',
              }}
            >
              {open ? copy.detailsHide : copy.details}
              <ChevronDown
                size={14}
                aria-hidden
                style={{
                  transform: open ? 'rotate(180deg)' : undefined,
                  transition: 'transform 150ms',
                }}
              />
            </button>
          </div>
        </td>
        <td className="adm py-3 pl-3 pr-5 align-top">
          {lead.phone ? (
            <CopyPhone phone={lead.phone} />
          ) : (
            <span style={{ color: 'var(--admin-muted)' }}>—</span>
          )}
        </td>
        <td className="adm px-3 py-3.5 align-top" style={{ overflowWrap: 'anywhere' }}>
          {lead.city ? (
            <span style={{ color: 'var(--admin-ink)' }}>{lead.city}</span>
          ) : (
            <span style={{ color: 'var(--admin-muted)' }}>{copy.noCity}</span>
          )}
        </td>
        <td className="adm px-3 py-3.5 align-top">
          <SizeLabel size={lead.size_answer} />
        </td>
        <td
          className="adm px-3 py-3.5 align-top tabular-nums"
          style={{ color: 'var(--admin-ink-2)' }}
        >
          <div style={{ whiteSpace: 'nowrap' }}>{formatDateTime(leadTime(lead))}</div>
          {ago && (
            <div className="adm mt-0.5 text-xs" style={{ color: 'var(--admin-muted)' }}>
              {ago}
            </div>
          )}
          {wasImportedLater(lead) && (
            <div className="adm mt-0.5 text-xs" style={{ color: 'var(--admin-muted)' }}>
              {copy.importedAt(formatDateTime(lead.received_at))}
            </div>
          )}
          <div className="adm mt-1">
            <WaitTag lead={lead} now={now} />
          </div>
        </td>
        <td className="adm px-3 py-3 align-top">
          <StatusSelect lead={lead} onStatus={props.onStatus} disabled={busyId === lead.id} />
        </td>
        <td className="adm px-3 py-3.5 align-top">
          <NoteBlock {...props} />
        </td>
      </tr>
      {open && (
        <tr style={{ background: 'var(--admin-primary-subtle)' }}>
          <td colSpan={7} className="adm px-4 pb-4 pt-1">
            <DetailPanel {...props} />
          </td>
        </tr>
      )}
    </>
  )
}

function SourceTag({ source }: { source: string }) {
  if (!source) return null
  return (
    <span
      className="adm inline-flex items-center rounded px-1.5 text-xs font-medium"
      style={{ height: 20, background: 'var(--admin-neutral-bg)', color: 'var(--admin-ink-2)' }}
    >
      {sourceTag(source)}
    </span>
  )
}

function SizeLabel({ size }: { size: string }) {
  if (!size) {
    return <span style={{ color: 'var(--admin-muted)' }}>{copy.noSize}</span>
  }
  if (needsAdvice(size)) {
    return (
      <span
        className="adm inline-flex items-center whitespace-nowrap rounded-full px-2.5 py-0.5 text-sm font-semibold"
        style={{ background: 'var(--admin-violet-bg)', color: 'var(--admin-violet)' }}
      >
        {size}
      </span>
    )
  }
  return <span style={{ color: 'var(--admin-ink)', fontWeight: 600 }}>{size}</span>
}

// Amber tag for a lead nobody has consulted for more than 24 hours.
function WaitTag({ lead, now }: { lead: TikTokLead; now: number }) {
  const days = waitingDays(lead, now)
  if (days < 1) return null
  return (
    <span
      className="adm inline-flex items-center whitespace-nowrap rounded-full px-2 text-xs font-semibold"
      style={{ height: 22, background: 'var(--admin-warn-bg)', color: 'var(--admin-warn)' }}
    >
      {copy.waiting(days)}
    </span>
  )
}

function CustomerName({ lead, large = false }: { lead: TikTokLead; large?: boolean }) {
  if (lead.unreadable) {
    return (
      <div>
        <div className="adm font-semibold" style={{ color: 'var(--admin-muted)' }}>
          {copy.unreadableName}
        </div>
        <div className="adm mt-0.5 text-xs" style={{ color: 'var(--admin-muted)' }}>
          {copy.unreadableBody}
        </div>
      </div>
    )
  }
  return (
    <div
      className="adm font-semibold"
      style={{ fontSize: large ? 17 : 15, lineHeight: 1.3, color: 'var(--admin-ink)' }}
    >
      {lead.name || <span style={{ color: 'var(--admin-muted)', fontWeight: 500 }}>{copy.noName}</span>}
    </div>
  )
}

function StatusSelect({
  lead,
  onStatus,
  disabled,
}: {
  lead: TikTokLead
  onStatus: (id: string, status: LeadStatus) => void
  disabled: boolean
}) {
  const style = STATUS_STYLE[lead.status]
  return (
    // The native arrow is drawn by the browser and ignores padding, so it is hidden
    // and a 16px chevron is placed over the pill's right side instead.
    <span className="adm relative inline-flex items-center">
      <select
        value={lead.status}
        disabled={disabled}
        aria-label={copy.colStatus}
        onChange={(e) => onStatus(lead.id, e.target.value as LeadStatus)}
        className="adm h-10 rounded-full border-0 text-xs font-semibold"
        style={{
          appearance: 'none',
          WebkitAppearance: 'none',
          paddingLeft: 14,
          paddingRight: 37, // 14 edge + 16 chevron + 7 gap to the longest label
          background: style.bg,
          color: style.fg,
          cursor: disabled ? 'not-allowed' : 'pointer',
        }}
      >
        {LEAD_STATUSES.map((s) => (
          <option key={s} value={s}>
            {copy.status[s]}
          </option>
        ))}
      </select>
      <ChevronDown
        size={16}
        strokeWidth={2.25}
        aria-hidden
        className="adm pointer-events-none absolute"
        style={{ right: 14, top: '50%', transform: 'translateY(-50%)', color: style.fg }}
      />
    </span>
  )
}

function NoteBlock({
  lead,
  noteEditId,
  noteDraft,
  busyId,
  onStartNote,
  onNoteDraft,
  onSaveNote,
  onCancelNote,
}: RowProps) {
  if (noteEditId === lead.id) {
    return (
      <div className="adm flex flex-col gap-2">
        <textarea
          value={noteDraft}
          onChange={(e) => onNoteDraft(e.target.value)}
          placeholder={copy.notePlaceholder}
          aria-label={copy.colNote}
          rows={3}
          maxLength={2000}
          autoFocus
          className="adm w-full rounded-md border p-2 text-sm outline-none"
          style={{
            borderColor: 'var(--admin-border-strong)',
            color: 'var(--admin-ink)',
            resize: 'vertical',
          }}
        />
        <div className="adm flex gap-2">
          <button
            type="button"
            disabled={busyId === lead.id}
            onClick={() => onSaveNote(lead.id)}
            className="adm h-10 rounded px-4 text-sm font-medium disabled:opacity-50"
            style={{ background: 'var(--admin-primary)', color: '#fff', cursor: 'pointer' }}
          >
            {copy.save}
          </button>
          <button
            type="button"
            onClick={onCancelNote}
            className="adm h-10 rounded px-4 text-sm font-medium"
            style={outlineButton}
          >
            {copy.cancel}
          </button>
        </div>
      </div>
    )
  }
  return (
    <div className="adm text-sm">
      {lead.note && <ClampedNote text={lead.note} />}
      <button
        type="button"
        onClick={() => onStartNote(lead)}
        className="adm text-sm font-medium"
        style={{
          color: 'var(--admin-primary)',
          background: 'transparent',
          cursor: 'pointer',
          padding: '4px 0',
        }}
      >
        {lead.note ? copy.editNote : copy.addNote}
      </button>
    </div>
  )
}

// Shows at most `lines` lines of a note; "Xem thêm" appears only if the text really is cut.
function ClampedNote({ text, lines = 2 }: { text: string; lines?: number }) {
  const [open, setOpen] = useState(false)
  const [overflowing, setOverflowing] = useState(false)
  const ref = useRef<HTMLParagraphElement>(null)

  useEffect(() => {
    const el = ref.current
    if (!el || open) return
    const observer = new ResizeObserver(() => setOverflowing(el.scrollHeight > el.clientHeight + 1))
    observer.observe(el)
    return () => observer.disconnect()
  }, [text, open])

  const clamp: React.CSSProperties = open
    ? {}
    : {
        display: '-webkit-box',
        WebkitLineClamp: lines,
        WebkitBoxOrient: 'vertical',
        overflow: 'hidden',
      }

  return (
    <div className="adm mb-1">
      <p
        ref={ref}
        className="adm m-0"
        style={{
          color: 'var(--admin-ink)',
          whiteSpace: 'pre-wrap',
          overflowWrap: 'anywhere',
          lineHeight: 1.45,
          ...clamp,
        }}
      >
        {text}
      </p>
      {(overflowing || open) && (
        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          aria-expanded={open}
          className="adm text-sm font-medium"
          style={{
            color: 'var(--admin-ink-2)',
            background: 'transparent',
            cursor: 'pointer',
            padding: '4px 0',
            textDecoration: 'underline',
          }}
        >
          {open ? copy.collapse : copy.more}
        </button>
      )}
    </div>
  )
}

function CopyPhone({ phone }: { phone: string }) {
  const [copied, setCopied] = useState(false)
  async function copyPhone() {
    try {
      await navigator.clipboard.writeText(phone)
      setCopied(true)
      toast.success(copy.phoneCopied)
      setTimeout(() => setCopied(false), 1500)
    } catch {
      toast.error(copy.phoneCopyError)
    }
  }
  return (
    <div className="adm flex flex-nowrap items-center gap-2">
      <span className="adm text-sm font-semibold tabular-nums" style={{ whiteSpace: 'nowrap' }}>
        {phone}
      </span>
      <button
        type="button"
        onClick={() => void copyPhone()}
        title={copy.phoneCopyHint}
        aria-label={`${copy.phoneCopyHint}: ${phone}`}
        className="adm inline-flex h-9 flex-none items-center justify-center gap-1.5 whitespace-nowrap rounded px-2.5 text-sm font-medium"
        style={outlineButton}
      >
        {copied ? <Check size={16} aria-hidden /> : <Copy size={16} aria-hidden />}
        {copied ? copy.copiedLabel : copy.copyLabel}
      </button>
    </div>
  )
}

function ContactButtons({ lead, card = false }: { lead: TikTokLead; card?: boolean }) {
  const button = `adm inline-flex ${card ? 'h-12 text-base' : 'h-9 text-sm'} items-center justify-center gap-1.5 whitespace-nowrap rounded px-3 font-medium`
  return (
    <div
      className={card ? 'adm grid grid-cols-2 gap-2' : 'adm flex flex-nowrap items-center gap-2'}
    >
      <a href={`tel:${lead.phone}`} className={button} style={outlineButton}>
        <Phone size={card ? 18 : 16} aria-hidden />
        {copy.call}
      </a>
      <a
        href={zaloHref(lead.phone)}
        target="_blank"
        rel="noreferrer"
        className={button}
        style={outlineButton}
      >
        {copy.zalo}
      </a>
    </div>
  )
}

// What a row hides: every timestamp, the whole note, TikTok's raw payload, delete.
function DetailPanel(props: RowProps) {
  const { lead, busyId, confirmId, raw, onAskRemove, onRemove } = props
  const label = { color: 'var(--admin-muted)' }
  const heading = 'adm m-0 mb-1.5 text-sm font-semibold'

  return (
    <div className="adm text-sm">
      <div className="adm grid gap-4 md:grid-cols-2">
        <div className="adm flex flex-col gap-4">
          <section>
            <h3 className={heading} style={{ color: 'var(--admin-ink)' }}>
              {copy.detailTimes}
            </h3>
            <dl className="adm m-0 grid grid-cols-[auto_1fr] gap-x-4 gap-y-1 tabular-nums">
              {lead.lead_created_at && (
                <>
                  <dt style={label}>{copy.detailSentByTikTok}</dt>
                  <dd className="adm m-0">{formatDateTimeFull(lead.lead_created_at)}</dd>
                </>
              )}
              <dt style={label}>{copy.detailReceived}</dt>
              <dd className="adm m-0">{formatDateTimeFull(lead.received_at)}</dd>
              {lead.status_changed_at && (
                <>
                  <dt style={label}>{copy.detailStatusChanged}</dt>
                  <dd className="adm m-0">{formatDateTimeFull(lead.status_changed_at)}</dd>
                </>
              )}
            </dl>
          </section>
          <section>
            <h3 className={heading} style={{ color: 'var(--admin-ink)' }}>
              {copy.detailNote}
            </h3>
            {lead.note ? (
              <p
                className="adm m-0"
                style={{
                  color: 'var(--admin-ink)',
                  whiteSpace: 'pre-wrap',
                  overflowWrap: 'anywhere',
                  lineHeight: 1.5,
                }}
              >
                {lead.note}
              </p>
            ) : (
              <p className="adm m-0" style={label}>
                {copy.detailNoNote}
              </p>
            )}
          </section>
        </div>

        <section className="adm min-w-0">
          <h3 className={heading} style={{ color: 'var(--admin-ink)' }}>
            {copy.detailRaw}
          </h3>
          {raw === 'loading' && <span style={label}>{copy.rawLoading}</span>}
          {raw === 'error' && <span style={{ color: 'var(--admin-danger)' }}>{copy.rawError}</span>}
          {raw && typeof raw === 'object' && raw.id === lead.id && (
            <pre
              className="adm m-0 max-h-[260px] overflow-auto rounded-md p-3 text-xs"
              style={{
                background: 'var(--admin-surface)',
                color: 'var(--admin-ink)',
                whiteSpace: 'pre-wrap',
                overflowWrap: 'anywhere',
              }}
            >
              {raw.text}
            </pre>
          )}
        </section>
      </div>

      <div className="adm mt-4 border-t pt-3" style={{ borderTopColor: 'var(--admin-border)' }}>
        {confirmId === lead.id ? (
          <div className="adm flex flex-col gap-2 sm:flex-row sm:items-center">
            <span style={{ color: 'var(--admin-danger)' }}>{copy.removeAsk}</span>
            <div className="adm flex gap-2">
              <button
                type="button"
                disabled={busyId === lead.id}
                onClick={() => onRemove(lead.id)}
                className="adm h-10 rounded px-4 text-sm font-medium disabled:opacity-50"
                style={{ background: 'var(--admin-danger)', color: '#fff', cursor: 'pointer' }}
              >
                {copy.removeConfirm}
              </button>
              <button
                type="button"
                onClick={() => onAskRemove(null)}
                className="adm h-10 rounded px-4 text-sm font-medium"
                style={outlineButton}
              >
                {copy.cancel}
              </button>
            </div>
          </div>
        ) : (
          <button
            type="button"
            onClick={() => onAskRemove(lead.id)}
            className="adm inline-flex h-10 items-center gap-2 rounded px-4 text-sm font-medium"
            style={{ ...outlineButton, color: 'var(--admin-danger)' }}
          >
            <Trash2 size={16} aria-hidden />
            {copy.removeLead}
          </button>
        )}
      </div>
    </div>
  )
}

function FilterSelect({
  label,
  value,
  onChange,
  options,
}: {
  label: string
  value: string
  onChange: (value: string) => void
  options: [string, string][]
}) {
  return (
    // Same treatment as the status pill: native arrow hidden, own 16px chevron.
    <span className="adm relative flex min-w-0 items-center">
      <select
        value={value}
        aria-label={label}
        onChange={(e) => onChange(e.target.value)}
        className="adm h-11 w-full min-w-0 rounded-md border text-sm"
        style={{
          appearance: 'none',
          WebkitAppearance: 'none',
          paddingLeft: 12,
          paddingRight: 36, // 12 edge + 16 chevron + 8 gap
          borderColor: 'var(--admin-border)',
          background: '#fff',
          color: 'var(--admin-ink)',
          textOverflow: 'ellipsis',
        }}
      >
        <option value="all">{label}</option>
        {options.map(([v, text]) => (
          <option key={v} value={v}>
            {text}
          </option>
        ))}
      </select>
      <ChevronDown
        size={16}
        strokeWidth={2.25}
        aria-hidden
        className="adm pointer-events-none absolute"
        style={{ right: 12, top: '50%', transform: 'translateY(-50%)', color: 'var(--admin-ink)' }}
      />
    </span>
  )
}

function Th({ children }: { children: React.ReactNode }) {
  return (
    <th
      className="adm px-3 py-2.5 text-left text-sm font-semibold"
      style={{ whiteSpace: 'nowrap' }}
    >
      {children}
    </th>
  )
}

function Panel({ children, center = false }: { children: React.ReactNode; center?: boolean }) {
  return (
    <div
      className={`adm rounded-lg border p-6 md:p-10 ${center ? 'text-center' : ''}`}
      style={{ borderColor: 'var(--admin-border)', background: 'var(--admin-surface)' }}
    >
      {children}
    </div>
  )
}

function SkeletonCard() {
  return (
    <div
      className="adm animate-pulse rounded-lg border p-4"
      style={{ borderColor: 'var(--admin-border)', background: 'var(--admin-surface)' }}
    >
      <div className="adm h-4 w-32 rounded" style={{ background: 'var(--admin-skel-a)' }} />
      <div className="adm mt-2 h-3 w-24 rounded" style={{ background: 'var(--admin-skel-b)' }} />
      <div className="adm mt-4 h-9 w-40 rounded" style={{ background: 'var(--admin-skel-a)' }} />
    </div>
  )
}

function startOfToday(now: number): number {
  const d = new Date(now)
  d.setHours(0, 0, 0, 0)
  return d.getTime()
}
