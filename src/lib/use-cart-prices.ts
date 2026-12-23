'use client'

import { useCallback, useMemo, useState } from 'react'
import useSWR from 'swr'
import { fetchLivePrices, type CartLinePrice, type PriceStatus } from '@/lib/cart-prices'
import { lineKey } from '@/lib/storage'
import type { CartItem } from '@/lib/types'

const NO_PRICES: Record<string, CartLinePrice> = {}

// One number per opening of a page. It is part of the SWR key, so prices fetched earlier in the same visit
// (SWR's shared cache) are never shown as current: every opening starts as 'loading' and asks the server.
let mounts = 0

/**
 * Live prices for the cart lines, from the shop's server. Keyed by the lines (not their quantities), so changing
 * a quantity does not refetch. Each mount uses its own cache entry, so old prices from an earlier page open
 * are never shown as current; within one mount keepPreviousData keeps the last answer while lines change. A price is shown only when it is here: 'ready' means every current line has one.
 */
export function useCartPrices(items: CartItem[]): {
  prices: Record<string, CartLinePrice>
  status: PriceStatus
  retry: () => void
} {
  const [mountId] = useState(() => (mounts += 1))
  const keys = useMemo(() => items.map(lineKey).sort(), [items])
  const swrKey = keys.length > 0 ? `cart-prices:${mountId}:${keys.join('|')}` : null
  const { data, error, mutate } = useSWR(swrKey, () => fetchLivePrices(items), {
    keepPreviousData: true,
    dedupingInterval: 5000,
    revalidateOnMount: true,
    revalidateOnFocus: true,
    errorRetryCount: 2,
  })
  const prices = data ?? NO_PRICES
  const complete = items.every((item) => prices[lineKey(item)] !== undefined)
  const status: PriceStatus = complete ? 'ready' : error ? 'failed' : 'loading'
  const retry = useCallback(() => {
    void mutate()
  }, [mutate])
  return { prices, status, retry }
}
