'use client'

import { ContentPageShell } from '@/components/content/ContentPageShell'
import { PolicyContact } from '@/components/content/PolicyContact'
import { Container } from '@/components/layout/Container'
import { PageHead } from '@/components/layout/PageHead'
import { Skeleton } from '@/components/ui/Skeleton'
import { CONTENT_PAGE_META, CONTENT_STATE_COPY, type ContentKind } from '@/lib/content-data'

interface ContentStateProps {
  kind: ContentKind
  state: 'loading' | 'error'
  onRetry?: () => void
}

// StatePage in the design: loading = the page head and a few card-shaped skeletons (picture rows for the blog,
// a single 760px column for the other pages); error = one box with the message, "Thử lại" and the two contacts.
function LoadingBody({ kind }: { kind: ContentKind }) {
  const cards = kind === 'blog'
  const count = cards ? 6 : 4
  return (
    <div
      aria-busy="true"
      className={`grid gap-2 md:gap-4 ${cards ? 'grid-cols-2 md:grid-cols-3 lg:grid-cols-4' : 'max-w-[760px] grid-cols-1'}`}
    >
      {Array.from({ length: count }).map((_, i) => (
        <div key={i} className="dd-card flex flex-col gap-2 p-3" aria-hidden="true">
          <Skeleton style={{ height: cards ? 120 : 20 }} />
          <Skeleton style={{ height: 16, width: '70%' }} />
          <Skeleton style={{ height: 16, width: '40%' }} />
        </div>
      ))}
    </div>
  )
}

function ErrorBody({ onRetry }: { onRetry?: () => void }) {
  return (
    <div role="alert" className="dd-card flex flex-col items-center gap-3 !border-[var(--accent)] px-4 py-8 text-center">
      <span
        aria-hidden="true"
        className="grid h-11 w-11 place-items-center rounded-full bg-[var(--accent-subtle)] text-[22px] font-bold text-[var(--accent)]"
      >
        !
      </span>
      <h2 className="m-0 text-[22px] font-semibold leading-[1.35]">{CONTENT_STATE_COPY.errorTitle}</h2>
      <p className="m-0 max-w-[480px] text-[16px] leading-[1.6] text-[var(--text-secondary)]">{CONTENT_STATE_COPY.errorBody}</p>
      <button type="button" onClick={onRetry} className="dd-btn">
        {CONTENT_STATE_COPY.retry}
      </button>
      <PolicyContact prefix="Gọi" stack />
    </div>
  )
}

// Loading (keeps the page layout) and error for one content page. Route loading.tsx / error.tsx render this;
// boards cs-<page>-loading|error.
export function ContentState({ kind, state, onRetry }: ContentStateProps) {
  const meta = CONTENT_PAGE_META[kind]
  return (
    <ContentPageShell topTitle={meta.topTitle} crumbs={meta.crumbs}>
      <PageHead title={meta.title} />
      <Container className="w-full pb-10 md:pb-14">
        {state === 'loading' ? (
          <>
            <span className="sr-only">{CONTENT_STATE_COPY.loading}</span>
            <LoadingBody kind={kind} />
          </>
        ) : (
          <ErrorBody onRetry={onRetry} />
        )}
      </Container>
    </ContentPageShell>
  )
}
