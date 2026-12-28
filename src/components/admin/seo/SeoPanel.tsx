'use client'

import { useState, type ReactNode } from 'react'
import { AlertCircle, ExternalLink } from 'lucide-react'
import { toast } from 'sonner'
import useSWR from 'swr'
import { CMS_BTN, CMS_BTN_PRIMARY, CMS_SUMMARY, CmsCard } from '@/components/admin/cms'
import { SeoChart } from '@/components/admin/seo/SeoChart'
import { adminCall, adminGet } from '@/lib/admin-api'
import {
  SEARCH_METRICS,
  SEO_COPY as copy,
  SEO_KEY_GUIDE,
  SEO_SECTIONS,
  VISIT_METRICS,
  channelName,
  formatPosition,
  formatWhole,
  pageName,
  seoChange,
  seoGuide,
  shortDate,
  sitemapStatus,
  vnClock,
  type SeoDays,
  type SeoGuide,
  type SeoIndexing,
  type SeoMetric,
  type SeoRow,
  type SeoSection,
  type SeoSitemap,
  type SeoSource,
  type SeoView,
} from '@/lib/admin-seo'

const TONE = { up: 'text-[var(--admin-ok)]', down: 'text-[var(--admin-danger)]', same: 'text-[var(--admin-muted)]' }
const ROWS = 10

async function load(path: string): Promise<SeoView> {
  const view = await adminGet<SeoView>(path)
  if (!view) throw new Error('seo')
  return view
}

export function SeoPanel() {
  const [days, setDays] = useState<SeoDays>(28)
  const { data, error, isLoading, isValidating, mutate } = useSWR(`/seo?days=${days}`, load, {
    keepPreviousData: true, // changing 7/28 keeps the old numbers on screen until the new ones are there
    revalidateOnFocus: false,
    refreshInterval: (latest) => (latest && (latest.search.running || latest.visits.running) ? 4000 : 0),
  })

  async function recheck() {
    const result = await adminCall('POST', '/seo/check')
    if ('error' in result) toast.error(copy.recheckFailed)
    await mutate()
  }

  if (!data) {
    return isLoading || !error ? (
      <div className="grid gap-4" aria-busy="true" aria-label="Đang tải số liệu">
        <span className="skel-a h-11 w-40 rounded-md" />
        <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          {[0, 1, 2, 3].map((i) => (
            <span key={i} className="skel-a h-[112px] rounded-lg" />
          ))}
        </div>
        <span className="skel-a h-[280px] rounded-lg" />
      </div>
    ) : (
      <CmsCard>
        <p role="alert" className="m-0 flex items-center gap-2 text-[15px] text-[var(--admin-danger)]">
          <AlertCircle size={18} aria-hidden /> {copy.loadError}
        </p>
        <button type="button" className={`${CMS_BTN} justify-self-start`} onClick={() => mutate()}>
          {copy.retry}
        </button>
      </CmsCard>
    )
  }

  const noKey = data.search.state === 'no_key'
  const running = data.search.running || data.visits.running
  const updated = [data.search.updated_at, data.visits.updated_at].filter((t): t is string => !!t).sort().at(-1)
  const recheckButton = noKey ? null : <RecheckButton running={running} next={data.next_check_at} onCheck={recheck} />

  return (
    <div className="grid min-w-0 grid-cols-[minmax(0,1fr)] gap-5">
      <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
        <div className="flex gap-2" role="group" aria-label="Số ngày">
          {([7, 28] as const).map((n) => (
            <button key={n} type="button" aria-pressed={days === n} onClick={() => setDays(n)} className={days === n ? `${CMS_BTN_PRIMARY} !min-w-0` : CMS_BTN}>
              {n} ngày
            </button>
          ))}
        </div>
        {updated ? (
          <span className="text-[14px] text-[var(--admin-muted)]">
            Cập nhật {vnClock(updated).time}, {vnClock(updated).date}
          </span>
        ) : null}
      </div>

      {noKey ? <GuideCard guide={SEO_KEY_GUIDE} /> : null}
      {error ? <p role="alert" className="m-0 text-[14px] text-[var(--admin-danger)]">{copy.loadError}</p> : null}

      <div className={`grid grid-cols-[minmax(0,1fr)] gap-7 transition-opacity ${isValidating && !running ? 'opacity-60' : ''}`}>
        <SourceSection source="search" view={data} section={data.search} metrics={SEARCH_METRICS} recheck={recheckButton}>
          {(range) => (
            <>
              <div className="grid gap-4 lg:grid-cols-2">
                <TopTable title="Từ khóa hàng đầu" note="Google giấu các từ khóa quá ít người tìm." first="Từ khóa" rows={range.queries} columns={SEARCH_COLUMNS} />
                <TopTable title="Trang hàng đầu trên Google" first="Trang" rows={range.pages} columns={SEARCH_COLUMNS} name={pageName} />
              </div>
              <div className="grid gap-4 lg:grid-cols-2">
                <IndexingCard indexing={data.search.indexing} />
                <SitemapCard sitemap={data.search.sitemap} />
              </div>
            </>
          )}
        </SourceSection>
        <SourceSection source="visits" view={data} section={data.visits} metrics={VISIT_METRICS} recheck={recheckButton}>
          {(range) => (
            <div className="grid gap-4 lg:grid-cols-2">
              <TopTable
                title="Khách đến từ đâu"
                first="Nguồn"
                rows={range.channels}
                name={channelName}
                columns={[
                  { label: 'Truy cập', value: (r) => formatWhole(r.sessions ?? 0) },
                  { label: 'Người', value: (r) => formatWhole(r.users ?? 0) },
                ]}
              />
              <TopTable
                title="Trang xem nhiều"
                note="Không tính trang quản trị."
                first="Trang"
                rows={range.pages}
                name={pageName}
                columns={[
                  { label: 'Lượt xem', value: (r) => formatWhole(r.views ?? 0) },
                  { label: 'Người', value: (r) => formatWhole(r.users ?? 0) },
                ]}
              />
            </div>
          )}
        </SourceSection>
      </div>
    </div>
  )
}

const SEARCH_COLUMNS: Column[] = [
  { label: 'Bấm', value: (r) => formatWhole(r.clicks ?? 0) },
  { label: 'Hiện', value: (r) => formatWhole(r.impressions ?? 0) },
  { label: 'Vị trí', value: (r) => (r.position ? formatPosition(r.position) : '–') },
]

function SourceSection({
  source,
  view,
  section,
  metrics,
  recheck,
  children,
}: {
  source: SeoSource
  view: SeoView
  section: SeoSection
  metrics: SeoMetric[]
  recheck: ReactNode
  children: (range: NonNullable<SeoSection['range']>) => ReactNode
}) {
  const [metricId, setMetricId] = useState(metrics[0].id)
  const metric = metrics.find((m) => m.id === metricId) ?? metrics[0]
  const text = SEO_SECTIONS[source]
  const guide = seoGuide(source, view, section.state)
  const { range, days, total } = section
  const empty = !days?.some((d) => d.impressions || d.sessions || d.views)

  return (
    <section aria-labelledby={`seo-${source}`} className="grid min-w-0 grid-cols-[minmax(0,1fr)] gap-4">
      <div>
        <h2 id={`seo-${source}`} className="m-0 text-[19px] font-semibold text-[var(--admin-ink)]">
          {text.title}
        </h2>
        <p className="m-0 mt-0.5 text-[14px] text-[var(--admin-muted)]">
          {text.product}
          {range ? `, ${shortDate(range.from)} đến ${shortDate(range.to)}. ${text.note}` : ''}
        </p>
      </div>

      {guide ? <GuideCard guide={guide} oldNumbers={range ? section.updated_at : undefined} action={recheck} /> : null}

      {range && days && total ? (
        <>
          <div className={`grid grid-cols-2 gap-3 ${metrics.length === 4 ? 'lg:grid-cols-4' : 'md:grid-cols-3'}`}>
            {metrics.map((m) => (
              <MetricCard key={m.id} metric={m} section={section} active={m.id === metric.id} onPick={() => setMetricId(m.id)} />
            ))}
          </div>
          {empty ? (
            <CmsCard>
              <p className="m-0 text-[15px] text-[var(--admin-muted)]">{copy.noNumbers}</p>
            </CmsCard>
          ) : (
            <CmsCard title={`${metric.label} theo ngày`} sub={metric.lowerIsBetter ? 'Đường càng lên cao càng tốt.' : undefined}>
              <SeoChart key={days.length} days={days} metric={metric} />
              <details className="min-w-0">
                <summary className={`${CMS_SUMMARY} !text-[14px]`}>Xem bảng số từng ngày</summary>
                <div className="overflow-x-auto">
                  <table className="w-full border-collapse text-[14px] tabular-nums">
                    <thead>
                      <tr>
                        <Th left>Ngày</Th>
                        {metrics.map((m) => (
                          <Th key={m.id}>{m.short}</Th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {[...days].reverse().map((d) => (
                        <tr key={d.date} className="border-t border-[var(--admin-border-soft)]">
                          <td className="py-2 pr-3">{shortDate(d.date)}</td>
                          {metrics.map((m) => {
                            const v = m.value(d)
                            return (
                              <td key={m.id} className="py-2 pl-3 text-right">
                                {v === null ? '–' : m.format(v)}
                              </td>
                            )
                          })}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </details>
            </CmsCard>
          )}
          {children(range)}
        </>
      ) : null}
    </section>
  )
}

function MetricCard({ metric, section, active, onPick }: { metric: SeoMetric; section: SeoSection; active: boolean; onPick: () => void }) {
  const value = section.total ? metric.value(section.total) : null
  const change = seoChange(metric, section.total, section.previous)
  return (
    <button
      type="button"
      aria-pressed={active}
      onClick={onPick}
      className={`grid min-w-0 cursor-pointer content-start gap-1 rounded-lg border bg-[var(--admin-surface)] p-3 text-left md:p-4 ${
        active ? 'border-[var(--admin-primary)] shadow-[inset_0_0_0_1px_var(--admin-primary)]' : 'border-[var(--admin-border)] hover:border-[var(--admin-border-strong)]'
      }`}
    >
      <span className="text-[14px] font-semibold text-[var(--admin-ink-2)]">{metric.label}</span>
      <span className="text-[24px] font-bold leading-tight tabular-nums text-[var(--admin-ink)] lg:text-[26px]">{value === null ? '–' : metric.format(value)}</span>
      {change ? <span className={`text-[13px] font-semibold leading-snug ${TONE[change.tone]}`}>{change.text}</span> : null}
      <span className="text-[13px] leading-snug text-[var(--admin-muted)]">{metric.hint}</span>
    </button>
  )
}

interface Column {
  label: string
  value: (row: SeoRow) => string
}

function Th({ children, left }: { children: ReactNode; left?: boolean }) {
  return <th className={`whitespace-nowrap pb-2 text-[13px] font-semibold text-[var(--admin-muted)] ${left ? 'pr-3 text-left' : 'pl-3 text-right'}`}>{children}</th>
}

function TopTable({ title, note, first, rows = [], columns, name = (n) => n }: { title: string; note?: string; first: string; rows?: SeoRow[]; columns: Column[]; name?: (name: string) => string }) {
  const [all, setAll] = useState(false)
  return (
    <CmsCard title={title} sub={note} className="content-start">
      {rows.length === 0 ? (
        <p className="m-0 text-[14px] text-[var(--admin-muted)]">{copy.noRows}</p>
      ) : (
        <table className="w-full border-collapse text-[14px]">
          <thead>
            <tr>
              <Th left>{first}</Th>
              {columns.map((c) => (
                <Th key={c.label}>{c.label}</Th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.slice(0, all ? undefined : ROWS).map((row) => (
              <tr key={row.name} className="border-t border-[var(--admin-border-soft)]">
                <td className="py-2 pr-1 leading-snug [overflow-wrap:anywhere]">{name(row.name)}</td>
                {columns.map((c) => (
                  <td key={c.label} className="py-2 pl-3 text-right tabular-nums">
                    {c.value(row)}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      )}
      {rows.length > ROWS ? (
        <button type="button" aria-expanded={all} onClick={() => setAll(!all)} className={`${CMS_BTN} justify-self-start`}>
          {all ? copy.less : `${copy.more} ${rows.length - ROWS}`}
        </button>
      ) : null}
    </CmsCard>
  )
}

function IndexingCard({ indexing }: { indexing?: SeoIndexing }) {
  const missing = indexing?.not_indexed ?? []
  return (
    <CmsCard title="Trang đã lên Google" className="content-start">
      {!indexing ? (
        <p className="m-0 text-[14px] text-[var(--admin-muted)]">{copy.noRows}</p>
      ) : indexing.denied ? (
        <p className="m-0 text-[14px] leading-normal text-[var(--admin-muted)]">
          Google không cho tài khoản này kiểm tra từng trang. Xem số tổng trong Search Console, mục Trang.
        </p>
      ) : (
        <>
          <div>
            <span className="text-[24px] font-bold tabular-nums">
              {indexing.indexed}/{indexing.total}
            </span>{' '}
            <span className="text-[14px] text-[var(--admin-muted)]">trang của web</span>
            {indexing.checked < indexing.total ? (
              <p className="m-0 mt-1 text-[14px] text-[var(--admin-warn)]">Lần này mới kiểm tra được {indexing.checked} trang.</p>
            ) : null}
          </div>
          {missing.length > 0 ? (
            <details>
              <summary className={`${CMS_SUMMARY} !text-[14px]`}>Xem {missing.length} trang chưa lên</summary>
              <ul className="m-0 grid list-none p-0 text-[14px]">
                {missing.map((p) => (
                  <li key={p.url} className="border-t border-[var(--admin-border-soft)] py-2 leading-snug">
                    <span className="[overflow-wrap:anywhere]">{pageName(p.url)}</span>
                    {p.reason ? <span className="block text-[13px] text-[var(--admin-muted)]">{p.reason}</span> : null}
                  </li>
                ))}
              </ul>
            </details>
          ) : null}
        </>
      )}
    </CmsCard>
  )
}

function SitemapCard({ sitemap }: { sitemap?: SeoSitemap }) {
  const status = sitemap ? sitemapStatus(sitemap) : null
  return (
    <CmsCard title="Sơ đồ trang (sitemap)" sub="Danh sách trang mà web gửi cho Google." className="content-start">
      {!sitemap || !status ? (
        <p className="m-0 text-[14px] text-[var(--admin-muted)]">{copy.noRows}</p>
      ) : (
        <div>
          <span className={`text-[18px] font-semibold ${status.tone === 'ok' ? 'text-[var(--admin-ok)]' : 'text-[var(--admin-warn)]'}`}>
            {status.tone === 'ok' ? '✓' : '!'} {status.label}
          </span>
          {sitemap.last_read ? <p className="m-0 mt-1 text-[14px] text-[var(--admin-muted)]">Google đọc lần cuối ngày {vnClock(sitemap.last_read).date}</p> : null}
        </div>
      )}
    </CmsCard>
  )
}

function RecheckButton({ running, next, onCheck }: { running: boolean; next?: string; onCheck: () => Promise<void> }) {
  const [sending, setSending] = useState(false)
  const busy = running || sending
  return (
    <span className="flex flex-wrap items-center gap-x-3 gap-y-1">
      <button
        type="button"
        disabled={busy || !!next}
        className={`${CMS_BTN_PRIMARY} disabled:cursor-not-allowed disabled:opacity-60`}
        onClick={async () => {
          setSending(true)
          await onCheck()
          setSending(false)
        }}
      >
        {busy ? copy.checking : copy.recheck}
      </button>
      {next && !busy ? <span className="text-[14px] text-[var(--admin-muted)]">Bấm lại được từ {vnClock(next).time}. Tải lại trang khi đến giờ.</span> : null}
    </span>
  )
}

function GuideCard({ guide, oldNumbers, action }: { guide: SeoGuide; oldNumbers?: string; action?: ReactNode }) {
  async function copyText(text: string) {
    try {
      await navigator.clipboard.writeText(text)
      toast.success('Đã sao chép')
    } catch {
      toast.error('Không sao chép được. Hãy bôi đen rồi chép tay.')
    }
  }
  return (
    <div className="grid min-w-0 gap-3 rounded-lg border border-[var(--admin-warn)] bg-[var(--admin-warn-bg)] p-3.5 text-[15px] leading-normal text-[var(--admin-ink)] md:p-5">
      <h3 className="m-0 flex items-center gap-2 text-[17px] font-semibold text-[var(--admin-warn)]">
        <AlertCircle size={18} aria-hidden className="shrink-0" /> {guide.title}
      </h3>
      {guide.body ? <p className="m-0 max-w-[720px]">{guide.body}</p> : null}
      {guide.steps.length > 0 ? (
        <ol className="m-0 grid list-decimal gap-1.5 pl-5">
          {guide.steps.map((s) => (
            <li key={s}>{s}</li>
          ))}
        </ol>
      ) : null}
      {guide.copy ? (
        <div className="flex flex-wrap items-center gap-2">
          <code className="min-w-0 rounded-md border border-[var(--admin-border)] bg-[var(--admin-surface)] px-3 py-2.5 text-[14px] [overflow-wrap:anywhere]">{guide.copy}</code>
          <button type="button" className={CMS_BTN} onClick={() => copyText(guide.copy!)}>
            Sao chép email
          </button>
        </div>
      ) : null}
      {guide.link || action ? (
        <div className="flex flex-wrap items-center gap-2">
          {guide.link ? (
            <a href={guide.link.href} target="_blank" rel="noreferrer" className={CMS_BTN}>
              {guide.link.label} <ExternalLink size={15} aria-hidden />
            </a>
          ) : null}
          {action}
        </div>
      ) : null}
      {oldNumbers ? <p className="m-0 text-[14px] text-[var(--admin-muted)]">Số liệu bên dưới là của lần lấy được gần nhất, ngày {vnClock(oldNumbers).date}.</p> : null}
    </div>
  )
}
