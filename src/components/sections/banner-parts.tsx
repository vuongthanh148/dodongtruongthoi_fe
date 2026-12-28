// Small pieces shared by the phone banner (design D) and the desktop banner (design G).

/** "A - B": the dash stays with A, and B stays on one line when it fits. */
export function HeadlineText({ text }: { text: string }) {
  const [, before, dash, after] = text.match(/^(.*?) ([-–—]) (.*)$/) ?? []
  if (!after) return text
  return (
    <>
      {`${before}\u00a0${dash} `}
      <span className="inline-block">{after}</span>
    </>
  )
}

export function ThinChevron({ left }: { left?: boolean }) {
  return (
    <svg aria-hidden="true" width="7" height="12" viewBox="0 0 7 12" className={left ? '-scale-x-100' : undefined}>
      <path d="M1 1l5 5-5 5" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}
