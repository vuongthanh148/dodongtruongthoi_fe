'use client'

import { ContentPageShell } from '@/components/content/ContentPageShell'
import { PolicyContact } from '@/components/content/PolicyContact'
import { Container } from '@/components/layout/Container'
import { PageHead } from '@/components/layout/PageHead'
import { CONTENT_PAGE_META, CONTENT_STATE_COPY, type ContentKind } from '@/lib/content-data'

interface ContentStateProps {
  kind: ContentKind
  onRetry?: () => void
}

// StatePage in the design: one box with the message, "Thử lại" and the two contacts.
function ErrorBody({ onRetry }: { onRetry?: () => void }) {
  return (
    <div role="alert" className="dd-card flex flex-col items-center gap-3 !border-[var(--accent)] px-4 py-8 text-center">
      <span
        aria-hidden="true"
        className="grid h-11 w-11 place-items-center rounded-full bg-[var(--accent-subtle)] text-[20px] md:text-[22px] font-bold text-[var(--accent)]"
      >
        !
      </span>
      <h2 className="m-0 text-[20px] md:text-[22px] font-semibold leading-[1.35]">{CONTENT_STATE_COPY.errorTitle}</h2>
      <p className="m-0 max-w-[480px] text-body leading-[1.6] text-[var(--text-secondary)]">{CONTENT_STATE_COPY.errorBody}</p>
      <button type="button" onClick={onRetry} className="dd-btn">
        {CONTENT_STATE_COPY.retry}
      </button>
      <PolicyContact prefix="Gọi" stack />
    </div>
  )
}

// Error state for one content page (error.tsx renders this); board cs-<page>-error. There is no loading.tsx on these
// pages: they need no data, and a loading screen would put a second h1, header and footer in the static HTML.
export function ContentState({ kind, onRetry }: ContentStateProps) {
  const meta = CONTENT_PAGE_META[kind]
  return (
    <ContentPageShell topTitle={meta.topTitle} crumbs={meta.crumbs}>
      <PageHead title={meta.title} />
      <Container className="w-full pb-10 md:pb-14">
        <ErrorBody onRetry={onRetry} />
      </Container>
    </ContentPageShell>
  )
}
