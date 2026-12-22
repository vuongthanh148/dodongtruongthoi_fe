import Link from 'next/link'
import { Container } from '@/components/layout/Container'
import { SectionTitle } from '@/components/ui/SectionTitle'
import { BLOG_POSTS } from '@/lib/content-data'

// lg: three bordered cards in a row. Below lg: a plain text list (styles: .dd-guide in globals.css).
export function CamNangSection() {
  const posts = BLOG_POSTS.slice(0, 3)
  if (posts.length === 0) return null

  return (
    <Container>
      <section className="mt-10 md:mt-12 lg:mt-8">
        <SectionTitle title="Cẩm nang" action={{ label: 'Xem tất cả', href: '/guides' }} />
        <div className="grid grid-cols-1 lg:grid-cols-3 lg:gap-3">
          {posts.map((post) => (
            <Link key={post.id} href={`/guides/${post.id}`} className="dd-guide">
              {post.title}
            </Link>
          ))}
        </div>
      </section>
    </Container>
  )
}
