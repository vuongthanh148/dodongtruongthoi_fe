'use client'

import { Fragment, useEffect, useState } from 'react'
import { CMS_INPUT, CmsCard } from '@/components/admin/cms'
import { fromMillions, hasPrice, toMillions } from '@/lib/admin-price-table'
import { defaultVariantRange, formatRange } from '@/lib/listing-price'
import { attrLabel } from '@/lib/variant-labels'
import type { VariantOption } from '@/lib/types'

export interface SizeFormRow {
  id: string
  size_label: string
  size_code: string
  sort_order: string
}

export interface SKUFormRow {
  size_code: string | null
  attrs: Record<string, string>
  /** VND, as text. */
  price: string
}

/** The grade option ("Hàng thường", "Chạm kĩ hơn") is shown as tabs, not as a column. */
const GRADE_KEY = 'hang'

function cartesian(arrays: string[][]): string[][] {
  return arrays.reduce<string[][]>((acc, arr) => acc.flatMap((prev) => arr.map((v) => [...prev, v])), [[]])
}

const sameSku = (a: SKUFormRow, b: SKUFormRow, keys: string[]) => a.size_code === b.size_code && keys.every((k) => a.attrs[k] === b.attrs[k])
const shape = (rows: SKUFormRow[]) => JSON.stringify(rows.map((r) => [r.size_code, r.attrs]))

export function PriceTable({
  sizes,
  variantOptions,
  defaultVariant,
  skus,
  onSkusChange,
  showMissing,
}: {
  sizes: SizeFormRow[]
  variantOptions: VariantOption[]
  defaultVariant: Record<string, string>
  skus: SKUFormRow[]
  onSkusChange: (skus: SKUFormRow[]) => void
  /** Marks the empty cells after a failed save. */
  showMissing: boolean
}) {
  // SKUs only store the options that change the price. Products saved before the "priced" flag existed fall back to
  // the keys their SKUs already use, otherwise no combination would match its price.
  const usedKeys = new Set(skus.flatMap((s) => Object.keys(s.attrs)))
  const flagged = variantOptions.some((o) => o.priced !== undefined)
  const priced = flagged ? variantOptions.filter((o) => o.priced === true) : skus.length > 0 ? variantOptions.filter((o) => usedKeys.has(o.key)) : variantOptions
  const keys = priced.map((o) => o.key)
  const columns: { code: string | null; label: string }[] =
    sizes.length > 0 ? sizes.map((s) => ({ code: s.size_code || null, label: s.size_label })) : [{ code: null, label: 'Giá' }]

  // One SKU per size and combination; a known combination keeps its price.
  const all: SKUFormRow[] = columns.flatMap(({ code }) =>
    cartesian(priced.map((o) => o.values)).map((combo) => {
      const row: SKUFormRow = { size_code: code, attrs: Object.fromEntries(keys.map((k, i) => [k, combo[i]])), price: '0' }
      return { ...row, price: skus.find((s) => sameSku(s, row, keys))?.price ?? '0' }
    })
  )
  const wanted = shape(all)
  const current = shape(skus)
  useEffect(() => {
    if (wanted !== current) onSkusChange(all)
    // eslint-disable-next-line react-hooks/exhaustive-deps -- runs when the set of combinations changes, not on each price
  }, [wanted, current])

  const grade = priced.find((o) => o.key === GRADE_KEY)
  const [gradeIndex, setGradeIndex] = useState(0)
  const gradeValue = grade?.values[gradeIndex] ?? grade?.values[0]
  // Frame first, then copper, whatever order the product lists them in.
  const rowOptions = priced.filter((o) => o.key !== GRADE_KEY).sort((a, b) => Number(b.key === 'khung') - Number(a.key === 'khung'))
  const rows = cartesian(rowOptions.map((o) => o.values))
  const text = (key: string, value: string) => (key === GRADE_KEY && value === 'thường' ? 'Hàng thường' : attrLabel(key, value))

  const cell = (combo: string[], column: { code: string | null; label: string }) => {
    const target: SKUFormRow = {
      size_code: column.code,
      attrs: { ...Object.fromEntries(rowOptions.map((o, i) => [o.key, combo[i]])), ...(grade && gradeValue ? { [GRADE_KEY]: gradeValue } : {}) },
      price: '0',
    }
    const index = all.findIndex((s) => sameSku(s, target, keys))
    if (index < 0) return null
    const name = [...combo.map((v, i) => text(rowOptions[i].key, v)), grade && gradeValue ? text(GRADE_KEY, gradeValue) : '', column.label].filter(Boolean).join(', ')
    return (
      <PriceInput
        key={JSON.stringify([target.size_code, target.attrs])}
        label={`Giá ${name}, triệu đồng`}
        vnd={all[index].price}
        invalid={showMissing && !hasPrice(all[index])}
        onChange={(price) => onSkusChange(all.map((s, i) => (i === index ? { ...s, price } : s)))}
      />
    )
  }

  // Same rule as the product cards: the default frame and copper, across sizes.
  const range = defaultVariantRange(all.filter(hasPrice).map((s) => ({ ...s, price: Number(s.price) })), defaultVariant, 0)

  return (
    <CmsCard title="Bảng giá" sub="Đơn vị: triệu đồng">
      {grade ? (
        <div role="group" aria-label="Loại hàng" className="flex gap-1 rounded-lg bg-[var(--admin-border-soft)] p-[3px] md:w-fit">
          {grade.values.map((value, i) => (
            <button
              key={value}
              type="button"
              aria-pressed={gradeIndex === i}
              onClick={() => setGradeIndex(i)}
              className={`h-11 flex-1 whitespace-nowrap rounded-md border-0 px-5 text-[14px] font-semibold text-[var(--admin-ink)] md:flex-none ${gradeIndex === i ? 'bg-[var(--admin-surface)]' : 'bg-transparent'}`}
            >
              {text(GRADE_KEY, value)}
            </button>
          ))}
        </div>
      ) : null}

      {/* Phone: one box per frame and copper. */}
      <div className="grid gap-3 md:hidden">
        {rows.map((combo) => (
          <div key={combo.join('|')} className="grid gap-2 rounded-lg border border-[var(--admin-border)] p-3">
            {combo.length > 0 ? <b className="text-[14px]">{combo.map((v, i) => text(rowOptions[i].key, v)).join(' · ')}</b> : null}
            <div className="grid grid-cols-3 gap-2">
              {columns.map((c) => (
                <div key={c.code ?? ''} className="grid gap-1 text-[13px] text-[var(--admin-ink-2)]">
                  <span>{c.label.replace(/ cm$/, '')}</span>
                  {cell(combo, c)}
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>

      {/* Tablet and desktop: a table. */}
      <table className="hidden w-full border-separate border-spacing-y-1.5 text-[14px] md:table">
        <thead>
          <tr className="text-[13px] text-[var(--admin-muted)]">
            {rowOptions.map((o) => (
              <th key={o.key} scope="col" className="pr-3 text-left font-semibold">
                {o.key === 'chat_lieu' ? 'Đồng' : o.label || o.key}
              </th>
            ))}
            {columns.map((c) => (
              <th key={c.code ?? ''} scope="col" className="w-[21%] pl-2.5 text-right font-semibold">
                {c.label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((combo) => (
            <tr key={combo.join('|')}>
              {combo.map((v, i) => (
                <td key={rowOptions[i].key} className="pr-3">
                  {text(rowOptions[i].key, v)}
                </td>
              ))}
              {columns.map((c) => (
                <Fragment key={c.code ?? ''}>
                  <td className="pl-2.5">{cell(combo, c)}</td>
                </Fragment>
              ))}
            </tr>
          ))}
        </tbody>
      </table>

      {range.min > 0 ? (
        <p className="m-0 rounded-md bg-[var(--admin-bg)] px-3 py-2.5 text-[14px] text-[var(--admin-ink-2)]">
          Giá hiển thị: <b>{formatRange(range.min, range.max)}</b>
        </p>
      ) : null}
    </CmsCard>
  )
}

/** Keeps the typed text ("13," while typing) and reports VND. */
function PriceInput({ label, vnd, invalid, onChange }: { label: string; vnd: string; invalid: boolean; onChange: (vnd: string) => void }) {
  const [draft, setDraft] = useState<string | null>(null)
  const typedWrong = draft !== null && draft.trim() !== '' && fromMillions(draft) === '0'
  return (
    <input
      type="text"
      inputMode="decimal"
      aria-label={label}
      aria-invalid={invalid || typedWrong || undefined}
      value={draft ?? toMillions(vnd)}
      onChange={(e) => {
        setDraft(e.target.value)
        onChange(fromMillions(e.target.value))
      }}
      onBlur={() => setDraft(null)}
      className={`${CMS_INPUT} text-right font-semibold tabular-nums aria-invalid:border-[var(--admin-danger)] aria-invalid:bg-[var(--admin-primary-subtle)]`}
    />
  )
}
