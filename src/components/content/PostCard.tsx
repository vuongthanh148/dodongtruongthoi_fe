'use client'

import Link from 'next/link'
import { useState } from 'react'
import { imgUrl } from '@/lib/image'
import { BLOG_COPY, type BlogPost } from '@/lib/content-data'

// Picture that fills its box (object-cover). Falls back to the bronze block if there is none or it fails to load.
function CoverImage({ post, className = '', eager = false }: { post: BlogPost; className?: string; eager?: boolean }) {
  const [failed, setFailed] = useState(false)
  const src = post.heroImage?.src
  const url = src && src.includes('res.cloudinary.com') && src.includes('/upload/') ? imgUrl(src, { w: 1000 }) : src
  if (!url || failed) return <div aria-hidden="true" className={`bronze-art dark ${className}`} />
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={url}
      alt={post.heroImage?.alt ?? post.title}
      loading={eager ? 'eager' : 'lazy'}
      decoding="async"
      onError={() => setFailed(true)}
      className={`block bg-[var(--bg-surface-alt)] object-cover ${className}`}
    />
  )
}

const TAG = 'block text-[14px] font-semibold leading-snug text-[var(--accent)]'

function PostMeta({ post }: { post: BlogPost }) {
  return (
    <span data-post-meta="" className="mt-1 block text-[14px] leading-5 text-[var(--text-muted-strong)]">
      {post.date} · {BLOG_COPY.readTime(post.readMinutes)}
    </span>
  )
}

/** Big card: picture on top (fills the column height from lg), tag, title, two lines of the excerpt and the date below. */
export function PostLeadCard({ post }: { post: BlogPost }) {
  return (
    <Link href={`/guides/${post.id}`} className="dd-card mm-tile flex min-w-0 flex-col overflow-hidden">
      <div className="relative block h-[120px] md:h-[230px] lg:h-auto lg:min-h-[330px] lg:flex-1">
        <CoverImage post={post} eager className="absolute inset-0 h-full w-full" />
      </div>
      <span className="block px-3 py-2.5 md:px-4 md:py-3">
        <span className={TAG}>{post.tag}</span>
        <span className="block font-heading text-[16px] font-semibold leading-[1.3] md:text-[22px]">{post.title}</span>
        <span className="mt-1 line-clamp-2 text-[16px] leading-6 text-[var(--text-secondary)]">{post.excerpt}</span>
        <PostMeta post={post} />
      </span>
    </Link>
  )
}

/** Row card: small picture (88px phone, 160px from md) beside tag, title and date. */
export function PostRowCard({ post, className = '' }: { post: BlogPost; className?: string }) {
  return (
    <Link
      href={`/guides/${post.id}`}
      className={`dd-card mm-tile grid min-w-0 grid-cols-[88px_minmax(0,1fr)] items-center gap-3 p-2 md:grid-cols-[160px_minmax(0,1fr)] ${className}`}
    >
      <CoverImage post={post} className="h-[66px] w-full rounded-md md:h-[110px]" />
      <span className="min-w-0">
        <span className={TAG}>{post.tag}</span>
        <span className="block text-[14px] font-semibold leading-[1.4] md:text-[18px]">{post.title}</span>
        <PostMeta post={post} />
      </span>
    </Link>
  )
}
