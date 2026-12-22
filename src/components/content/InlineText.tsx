import Link from 'next/link'

// Text with inline [label](/internal-path) links, rendered as next/link. Internal hrefs only.
export function InlineText({ text }: { text: string }) {
  const re = /\[([^\]]+)\]\((\/[^)\s]*)\)/g
  const out: React.ReactNode[] = []
  let last = 0
  let m: RegExpExecArray | null
  while ((m = re.exec(text))) {
    if (m.index > last) out.push(text.slice(last, m.index))
    out.push(
      <Link key={m.index} href={m[2]} className="font-semibold text-[var(--accent)] underline">
        {m[1]}
      </Link>
    )
    last = m.index + m[0].length
  }
  if (out.length === 0) return <>{text}</>
  if (last < text.length) out.push(text.slice(last))
  return <>{out}</>
}
