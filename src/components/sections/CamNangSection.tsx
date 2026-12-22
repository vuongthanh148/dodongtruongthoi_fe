import Link from 'next/link'
import { ArticleImage } from '@/components/content/ArticleImage'
import { Container } from '@/components/layout/Container'
import { SectionTitle } from '@/components/ui/SectionTitle'
import { BLOG_POSTS } from '@/lib/content-data'

export function CamNangSection() {
  const posts = BLOG_POSTS.slice(0, 3)
  if (posts.length === 0) return null

  return (
    <Container>
      <section className="mt-10 md:mt-12 lg:mt-8">
        <SectionTitle title="Cẩm nang" action={{ label: 'Xem tất cả', href: '/guides' }} />
        <div className="grid grid-cols-1 gap-2 md:grid-cols-3 md:gap-3">
          {posts.map((post) => (
            <Link key={post.id} href={`/guides/${post.id}`} className="dd-card dd-guide flex flex-col overflow-hidden">
              <div className="aspect-[16/9] overflow-hidden">
                <ArticleImage src={post.heroImage?.src} alt={post.heroImage?.alt ?? post.title} ratio="16/9" />
              </div>
              <span className="p-3 text-[14px] font-semibold leading-snug">{post.title}</span>
            </Link>
          ))}
        </div>
      </section>
    </Container>
  )
}
