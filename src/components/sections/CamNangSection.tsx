import Link from 'next/link'
import { Container } from '@/components/layout/Container'
import { SectionTitle } from '@/components/ui/SectionTitle'
import { BLOG_POSTS } from '@/lib/content-data'

export function CamNangSection() {
  const posts = BLOG_POSTS.slice(0, 3)
  if (posts.length === 0) return null

  return (
    <Container>
      <section className="mt-6 md:mt-8">
        <SectionTitle title="Cẩm nang" action={{ label: 'Xem tất cả', href: '/cam-nang' }} />
        <div className="grid grid-cols-1 gap-2 md:grid-cols-3 md:gap-3">
          {posts.map((post) => (
            <Link key={post.id} href={`/cam-nang/${post.id}`} className="dd-card p-3 text-[14px] font-semibold leading-snug">
              {post.title}
            </Link>
          ))}
        </div>
      </section>
    </Container>
  )
}
