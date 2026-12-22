'use client'

import { Container } from '@/components/layout/Container'
import { Contacts, PANEL_ACTIONS, StatePanel } from '@/components/listing/StatePanel'

// Error state of the dense design (StatePage): fixed Vietnamese text, never the raw error message.
export default function ErrorPage({ reset }: { error: Error; reset: () => void }) {
  return (
    <Container className="flex min-h-screen flex-col justify-center py-10">
      <StatePanel tone="error" title="Không tải được trang" text="Lỗi kết nối. Vui lòng thử lại.">
        <div className={PANEL_ACTIONS}>
          <button type="button" onClick={reset} className="dd-btn">
            Thử lại
          </button>
        </div>
        <Contacts />
      </StatePanel>
    </Container>
  )
}
