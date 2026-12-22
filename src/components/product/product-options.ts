import { SIZE_GROUP_LABEL, SWATCH_KEY, groupLabel, optionHint, optionRank, valueLabel } from '@/lib/pdp-options'
import { formatMillions, optionDeltaLine, type PriceAt } from '@/lib/pdp-price'
import { ROOM_SIZES } from '@/lib/room-fit'
import { attrLabel, type LabelSource } from '@/lib/variant-labels'
import type { Product, ProductSize, VariantOption } from '@/lib/types'
import type { OptionItem, SwatchItem } from '@/components/product/OptionGroup'

/** '90×170' for a size in the room picker, else the CMS name without a trailing 'cm'. */
export function sizeText(size: Pick<ProductSize, 'code' | 'name'> | undefined): string {
  if (!size) return ''
  const known = ROOM_SIZES.find((s) => s.code === size.code)
  return known ? known.label : size.name.replace(/\s*cm\s*$/i, '').trim()
}

/** Shown name of one option value. */
export function valueText(key: string, value: string, overrides?: LabelSource): string {
  return valueLabel(key, value) ?? attrLabel(key, value, overrides)
}

/** '90×170 cm · gỗ sồi · đồng vàng · hàng thường': size, then the options in page order. */
export function configLine(
  size: ProductSize | undefined,
  options: VariantOption[],
  attrs: Record<string, string>,
  overrides?: LabelSource
): string {
  const parts = sortedOptions(options)
    .map((o) => (attrs[o.key] ? valueText(o.key, attrs[o.key], overrides).toLocaleLowerCase('vi') : ''))
    .filter(Boolean)
  return [size ? `${sizeText(size)} cm` : '', ...parts].filter(Boolean).join(' · ')
}

export function sortedOptions(options: VariantOption[]): VariantOption[] {
  return options
    .map((o, i) => ({ o, i }))
    .sort((a, b) => optionRank(a.o.key) - optionRank(b.o.key) || a.i - b.i)
    .map(({ o }) => o)
}

export type OptionGroupModel =
  | { kind: 'buttons'; key: string; label: string; hint: string | null; items: OptionItem[] }
  | { kind: 'swatches'; key: string; label: string; hint: string | null; items: SwatchItem[] }

interface Inputs {
  product: Product
  /** Price with any campaign applied; null = not sold. */
  priceAt: PriceAt
  sizeId: string
  attrs: Record<string, string>
  overrides?: LabelSource
  onSize: (id: string) => void
  onAttr: (key: string, value: string) => void
}

export function sizeGroup({ product, priceAt, sizeId, attrs, onSize }: Inputs): OptionGroupModel {
  const wall = ROOM_SIZES.find((s) => s.code === product.sizes.find((x) => x.id === sizeId)?.code)?.wall
  return {
    kind: 'buttons',
    key: 'size',
    label: SIZE_GROUP_LABEL,
    hint: wall ? `Hợp tường ngang ${wall}.` : null,
    items: product.sizes.map((size) => {
      // Price of this size with the options now chosen, so it matches the total.
      const price = priceAt(size.code, attrs)
      return {
        id: size.id,
        label: sizeText(size),
        sub: price === null ? 'Không có' : formatMillions(price),
        on: size.id === sizeId,
        disabled: price === null,
        onSelect: () => onSize(size.id),
      }
    }),
  }
}

export function optionGroups(inputs: Inputs): OptionGroupModel[] {
  const { product, priceAt, sizeId, attrs, overrides, onAttr } = inputs
  const sizeCode = product.sizes.find((s) => s.id === sizeId)?.code ?? product.sizes[0]?.code
  return sortedOptions(product.variantOptions).map((opt): OptionGroupModel => {
    const chosen = attrs[opt.key]
    const label = groupLabel(opt.key, opt.label)
    const hint = optionHint(opt.key, chosen)
    // The default variant's value comes first: it is the base the other prices are compared with.
    const base = product.defaultVariant[opt.key]
    const values = base && opt.values.includes(base) ? [base, ...opt.values.filter((v) => v !== base)] : opt.values
    if (opt.key === SWATCH_KEY) {
      return {
        kind: 'swatches',
        key: opt.key,
        label,
        hint,
        items: opt.values.map((val) => ({
          id: val,
          label: attrLabel(opt.key, val, overrides),
          on: chosen === val,
          onSelect: () => onAttr(opt.key, val),
        })),
      }
    }
    return {
      kind: 'buttons',
      key: opt.key,
      label,
      hint,
      items: values.map((val) => {
        const sold = priceAt(sizeCode, { ...attrs, [opt.key]: val }) !== null
        return {
          id: val,
          label: valueText(opt.key, val, overrides),
          sub: sold ? optionDeltaLine(priceAt, sizeCode, attrs, opt.key, values, val) : 'Không có',
          on: chosen === val,
          // Same rule as before: a combination that is not sold is disabled, unless it is the current pick.
          disabled: !sold && chosen !== val,
          onSelect: () => onAttr(opt.key, val),
        }
      }),
    }
  })
}
