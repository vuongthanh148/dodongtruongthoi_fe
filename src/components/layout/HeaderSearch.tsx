import { useRouter } from 'next/navigation'
import { useEffect, useRef, useState } from 'react'
import { IconSearch } from '@/components/icons'
import { SearchResultsDropdown } from '@/components/ui/SearchResultsDropdown'

export function HeaderSearch({
  id,
  className = '',
  placeholder = 'Tìm tranh: Mã Đáo, Chim Công…',
}: {
  id: string
  className?: string
  placeholder?: string
}) {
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
      <div className="search-field flex h-12 min-w-0 items-center overflow-hidden rounded-lg border-[1.5px] border-[var(--accent)] bg-[var(--bg-card)]">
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
          placeholder={placeholder}
          className="h-full min-w-0 flex-1 text-ellipsis bg-transparent px-2 text-[16px] text-[var(--text-primary)] outline-none placeholder:text-[var(--text-muted)]"
        />
        {/* phones: the keyboard's search key submits */}
        <button
          type="submit"
          className="hidden h-full shrink-0 bg-[var(--accent)] px-6 text-[14px] font-semibold text-[var(--on-accent,#fffdf7)] md:block"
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
