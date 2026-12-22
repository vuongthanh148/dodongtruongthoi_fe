'use client'

import { useEffect, useState } from 'react'

// The QR library is loaded here only, when the desktop screen is shown.
export function QrScreen({ url }: { url: string }) {
  const [qr, setQr] = useState<{ d: string; n: number } | null>(null)

  useEffect(() => {
    let cancelled = false
    import('qrcode-generator').then(({ default: qrcode }) => {
      if (cancelled) return
      const code = qrcode(0, 'M')
      code.addData(url)
      code.make()
      const n = code.getModuleCount()
      let d = ''
      for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) if (code.isDark(r, c)) d += `M${c} ${r}h1v1h-1z`
      setQr({ d, n })
    })
    return () => {
      cancelled = true
    }
  }, [url])

  return (
    <div style={{ flex: 1, display: 'grid', placeContent: 'center', justifyItems: 'center', gap: 20, padding: 32 }}>
      <h1 style={{ margin: 0, fontFamily: 'var(--font-heading)', fontSize: 28, lineHeight: '36px', fontWeight: 700, color: 'var(--text-primary, #2b1a10)' }}>Xem bằng camera điện thoại</h1>
      <div style={{ width: 260, height: 260, background: '#fff', borderRadius: 8 }}>
        {qr && (
          <svg role="img" aria-label="Mã QR mở trang xem tranh bằng camera" width="260" height="260" viewBox={`-4 -4 ${qr.n + 8} ${qr.n + 8}`} shapeRendering="crispEdges" style={{ display: 'block', borderRadius: 8 }}>
            <path d={qr.d} fill="#1d120b" />
          </svg>
        )}
      </div>
      <p style={{ margin: 0, fontSize: 18, lineHeight: '24px', color: 'var(--text-secondary, #5b4535)' }}>Quét mã bằng điện thoại</p>
    </div>
  )
}
