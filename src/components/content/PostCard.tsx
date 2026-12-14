import Link from 'next/link'
import { ArticleImage } from '@/components/content/ArticleImage'
import { BLOG_COPY, type BlogPost } from '@/lib/content-data'

export function PostMeta({ post, size = 12 }: { post: BlogPost; size?: 12 | 13 }) {
  return (
    <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1" style={{ fontSize: size, color: 'var(--text-muted)' }}>
      <span style={{ color: 'var(--bronze)', fontWeight: 600 }}>{post.tag}</span>
      <span>{post.date}</span>
      <span>{BLOG_COPY.readTime(post.readMinutes)}</span>
    </div>
  )
}

// Blog card. Titles use the body font at 600 (HANDOFF: card titles are body font).
// The featured card puts the image and text side by side at lg+.
export function PostCard({ post, featured = false, compact = false }: { post: BlogPost; featured?: boolean; compact?: boolean }) {
  if (compact) {
    return (
      <Link
        href={`/cam-nang/${post.id}`}
        className="mm-tile grid min-w-0 grid-cols-[96px_minmax(0,1fr)] items-center gap-3 rounded-[10px] border border-[var(--border-soft)] bg-[var(--bg-card)] p-2 md:grid-cols-[160px_minmax(0,1fr)] lg:grid-cols-[200px_minmax(0,1fr)]"
      >
        <div className="aspect-[3/2] overflow-hidden rounded-[6px] lg:aspect-auto lg:h-full lg:min-h-[130px]">
          <ArticleImage src={post.heroImage?.src} alt={post.heroImage?.alt ?? post.title} ratio="3/2" className="lg:!aspect-auto" />
        </div>
        <div className="flex min-w-0 flex-col gap-1">
          <PostMeta post={post} />
          <div
            className="text-[14px] md:text-[18px]"
            style={{ fontFamily: 'var(--font-body)', fontWeight: 600, lineHeight: 1.35, color: 'var(--text-primary)', textWrap: 'balance' }}
          >
            {post.title}
          </div>
        </div>
      </Link>
    )
  }
  return (
    <Link
      href={`/cam-nang/${post.id}`}
      className={
        featured
          ? 'mm-tile flex min-w-0 flex-col gap-4 md:gap-5 '
          : 'mm-tile flex min-w-0 flex-col gap-3'
      }
    >
      <div className={`overflow-hidden rounded-[10px] ${featured ? 'aspect-[16/10] lg:aspect-[2.1/1]' : 'aspect-[16/9]'}`}>
        <ArticleImage src={post.heroImage?.src} alt={post.heroImage?.alt ?? post.title} ratio={featured ? '16/10' : '16/9'} className={featured ? 'lg:!aspect-auto' : ''} />
      </div>
      <div className="flex min-w-0 flex-col gap-3">
        <PostMeta post={post} />
        <div
          className={featured ? 'text-[22px] lg:text-[28px]' : 'text-[18px]'}
          style={{
            fontFamily: 'var(--font-body)',
            fontWeight: 600,
            lineHeight: 1.25,
            color: 'var(--text-primary)',
            textWrap: 'balance',
          }}
        >
          {post.title}
        </div>
        <div style={{ fontSize: 14, color: 'var(--text-secondary)', lineHeight: 1.6 }}>{post.excerpt}</div>
        {featured ? (
          <div className="mt-1" style={{ fontFamily: 'var(--font-body)', fontStyle: 'italic', color: 'var(--accent)', fontSize: 15 }}>
            {BLOG_COPY.readMore}
          </div>
        ) : null}
      </div>
    </Link>
  )
}
