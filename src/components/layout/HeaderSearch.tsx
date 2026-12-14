import { useRouter } from 'next/navigation'
import { useEffect, useRef, useState } from 'react'
import { IconSearch } from '@/components/icons'
import { SearchResultsDropdown } from '@/components/ui/SearchResultsDropdown'

export function HeaderSearch({ id, className = '' }: { id: string; className?: string }) {
  const router = useRouter()
  const [query, setQuery] = useState('')
  const [focused, setFocused] = useState(false)
  const blurTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined)

  useEffect(() => () => clearTimeout(blurTimer.current), [])

  function submit(e: React.FormEvent) {
    e.preventDefault()
    const q = query.trim()
    setFocused(false)
    router.push(q ? `/products?q=${encodeURIComponent(q)}` : '/products')
  }

  return (
    <form role="search" onSubmit={submit} className={`relative min-w-0 ${className}`}>
      <label className="sr-only" htmlFor={id}>
        Tìm tranh
      </label>
      <div className="flex h-12 min-w-0 items-center overflow-hidden rounded-lg border-[1.5px] border-[var(--accent)] bg-[var(--bg-card)] focus-within:shadow-[0_0_0_3px_var(--accent-subtle)]">
        <span className="flex shrink-0 pl-3">
          <IconSearch size={16} color="var(--text-muted)" />
        </span>
        <input
          id={id}
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onFocus={() => {
            clearTimeout(blurTimer.current)
            setFocused(true)
          }}
          onBlur={() => {
            blurTimer.current = setTimeout(() => setFocused(false), 150)
          }}
          placeholder="Tìm tranh: Mã Đáo…"
          className="h-full min-w-0 flex-1 bg-transparent px-2 text-[16px] text-[var(--text-primary)] outline-none placeholder:text-[var(--text-muted)]"
        />
        <button
          type="submit"
          className="h-full shrink-0 bg-[var(--accent)] px-4 text-[14px] font-semibold text-[var(--on-accent,#fffdf7)] md:px-6"
        >
          Tìm
        </button>
      </div>
      <SearchResultsDropdown
        query={query}
        open={focused}
        onNavigate={() => {
          setQuery('')
          setFocused(false)
        }}
      />
    </form>
  )
}
