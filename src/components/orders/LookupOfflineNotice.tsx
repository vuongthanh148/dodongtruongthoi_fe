'use client'

import { useState } from 'react'
import { ORDER_LOOKUP_COPY } from '@/lib/content-data'
import { ContactActions } from './ContactActions'

// The API could not be reached. Orders are not affected; retry or call.
export function LookupOfflineNotice({ onRetry }: { onRetry: () => void | Promise<void> }) {
  const [retrying, setRetrying] = useState(false)

  async function retry() {
    setRetrying(true)
    try {
      await onRetry()
    } finally {
      setRetrying(false)
    }
  }

  return (
    <section role="alert" className="dd-card flex flex-col gap-4 border-[var(--accent)] p-4 md:p-6">
      <h2 className="m-0 font-body text-[16px] md:text-[18px] font-semibold leading-[26px]">{ORDER_LOOKUP_COPY.offlineTitle}</h2>
      <p className="m-0 text-body leading-[1.6] text-[var(--text-secondary)]">{ORDER_LOOKUP_COPY.offlineBody}</p>
      <button type="button" onClick={retry} disabled={retrying} className="dd-btn dd-btn-solid h-12 disabled:cursor-not-allowed disabled:opacity-60">
        {retrying ? ORDER_LOOKUP_COPY.offlineRetrying : ORDER_LOOKUP_COPY.offlineRetry}
      </button>
      <ContactActions />
    </section>
  )
}
