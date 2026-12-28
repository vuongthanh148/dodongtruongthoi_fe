'use client'

import { useState, type KeyboardEvent, type PointerEvent } from 'react'
import { niceTop, shortDate, type SeoDay, type SeoMetric } from '@/lib/admin-seo'

const LINE = 'var(--admin-primary)'

/**
 * One metric per day. The SVG stretches to the box, so its lines keep their width (non-scaling-stroke)
 * and everything with a fixed shape (dots, text) is HTML on top.
 */
export function SeoChart({ days, metric }: { days: SeoDay[]; metric: SeoMetric }) {
  const [picked, setPicked] = useState<number | null>(null)
  const values = days.map((d) => metric.value(d))
  const known = values.filter((v): v is number => v !== null)
  const top = niceTop(Math.max(0, ...known))
  const flip = metric.lowerIsBetter
  // Position starts at 1 (top of Google) and grows downwards.
  const low = flip ? 1 : 0
  const x = (i: number) => (days.length > 1 ? (i / (days.length - 1)) * 100 : 50)
  const y = (v: number) => {
    const share = ((v - low) / (top - low)) * 100
    return flip ? share : 100 - share
  }
  const grid = [low, (low + top) / 2, top]
  const gridText = (v: number) => (Number.isInteger(v) && !metric.format(v).includes('%') ? String(v) : metric.format(v))

  // Days without a value break the line instead of dropping to zero.
  const runs: number[][] = []
  values.forEach((v, i) => {
    if (v === null) return
    const last = runs[runs.length - 1]
    if (last && last[last.length - 1] === i - 1) last.push(i)
    else runs.push([i])
  })
  const path = (run: number[]) => run.map((i, k) => `${k ? 'L' : 'M'}${x(i)} ${y(values[i]!)}`).join(' ')

  const active = picked !== null && picked < days.length ? picked : null
  const pick = (e: PointerEvent<HTMLDivElement>) => {
    const box = e.currentTarget.getBoundingClientRect()
    const share = (e.clientX - box.left) / box.width
    setPicked(Math.min(days.length - 1, Math.max(0, Math.round(share * (days.length - 1)))))
  }
  const onKey = (e: KeyboardEvent) => {
    const step = { ArrowLeft: -1, ArrowRight: 1 }[e.key]
    if (!step) return
    e.preventDefault()
    setPicked((p) => Math.min(days.length - 1, Math.max(0, (p ?? days.length - 1 - step) + step)))
  }
  const readout = (i: number) => {
    const v = values[i]
    return v === null ? 'không có' : metric.format(v)
  }
  const every = days.length > 7 ? 7 : 2 // a label per day would run together on a phone
  const labelled = days.map((_, i) => i).filter((i) => (days.length - 1 - i) % every === 0)

  return (
    <div>
      <div className="flex h-[180px] gap-2 md:h-[220px]">
        <div aria-hidden="true" className="relative w-10 shrink-0 text-right text-[12px] tabular-nums text-[var(--admin-muted)]">
          {grid.map((v) => (
            <span key={v} className="absolute right-0 -translate-y-1/2 leading-none" style={{ top: `${y(v)}%` }}>
              {gridText(v)}
            </span>
          ))}
        </div>
        <div
          role="slider"
          tabIndex={0}
          aria-label={`${metric.label} theo ngày. Bấm phím trái, phải để xem từng ngày.`}
          aria-valuemin={0}
          aria-valuemax={days.length - 1}
          aria-valuenow={active ?? days.length - 1}
          aria-valuetext={`${shortDate(days[active ?? days.length - 1].date)}: ${readout(active ?? days.length - 1)}`}
          onKeyDown={onKey}
          onPointerMove={pick}
          onPointerDown={pick}
          onPointerLeave={(e) => {
            if (e.pointerType === 'mouse') setPicked(null)
          }}
          onBlur={() => setPicked(null)}
          className="relative min-w-0 flex-1 cursor-crosshair touch-pan-y"
        >
          <svg aria-hidden="true" viewBox="0 0 100 100" preserveAspectRatio="none" className="absolute inset-0 h-full w-full overflow-visible">
            {grid.map((v) => (
              <line key={v} x1={0} x2={100} y1={y(v)} y2={y(v)} stroke="var(--admin-border)" strokeWidth={1} vectorEffect="non-scaling-stroke" />
            ))}
            {runs.map((run) =>
              flip || run.length < 2 ? null : (
                <path key={`a${run[0]}`} d={`${path(run)} L${x(run[run.length - 1])} 100 L${x(run[0])} 100 Z`} fill={LINE} opacity={0.08} />
              )
            )}
            {active !== null ? (
              <line x1={x(active)} x2={x(active)} y1={0} y2={100} stroke="var(--admin-border-strong)" strokeWidth={1} vectorEffect="non-scaling-stroke" />
            ) : null}
            {runs.map((run) => (
              <path key={run[0]} d={path(run)} fill="none" stroke={LINE} strokeWidth={2} strokeLinejoin="round" strokeLinecap="round" vectorEffect="non-scaling-stroke" />
            ))}
          </svg>
          {values.map((v, i) =>
            v !== null && (i === active || days.length <= 7 || runs.some((run) => run.length === 1 && run[0] === i)) ? (
              <span
                key={days[i].date}
                aria-hidden="true"
                className="absolute h-2 w-2 -translate-x-1/2 -translate-y-1/2 rounded-full ring-2 ring-[var(--admin-surface)]"
                style={{ left: `${x(i)}%`, top: `${y(v)}%`, background: LINE }}
              />
            ) : null
          )}
          {active !== null ? (
            <div
              className="pointer-events-none absolute top-0 z-10 whitespace-nowrap rounded-md border border-[var(--admin-border)] bg-[var(--admin-surface)] px-2.5 py-1.5 text-[13px] shadow-sm"
              style={active > (days.length - 1) / 2 ? { right: `calc(${100 - x(active)}% + 10px)` } : { left: `calc(${x(active)}% + 10px)` }}
            >
              <div className="text-[16px] font-bold tabular-nums text-[var(--admin-ink)]">{readout(active)}</div>
              <div className="text-[var(--admin-muted)]">
                {metric.label}, {shortDate(days[active].date)}
              </div>
            </div>
          ) : null}
        </div>
      </div>
      <div aria-hidden="true" className="relative ml-12 mt-2 h-4 text-[12px] tabular-nums text-[var(--admin-muted)]">
        {labelled.map((i) => (
          <span
            key={i}
            className={`absolute ${i === 0 ? '' : i === days.length - 1 ? '-translate-x-full' : '-translate-x-1/2'}`}
            style={{ left: `${x(i)}%` }}
          >
            {shortDate(days[i].date)}
          </span>
        ))}
      </div>
    </div>
  )
}
