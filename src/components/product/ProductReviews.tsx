import { IconStar } from '@/components/icons'
import { ReviewForm } from '@/components/product/ReviewForm'
import { SectionTitle } from '@/components/ui/SectionTitle'
import type { Product } from '@/lib/types'
import type { Review } from '@/lib/storefront-api'

// Approved reviews, then the write-a-review form folded at the bottom. The list only shows when there are reviews;
// the form is always there.
export function ProductReviews({ product, reviews }: { product: Product; reviews: Review[] }) {
  return (
    <section>
      {reviews.length > 0 && (
        <>
          <SectionTitle title="Đánh giá" />
          {product.reviewCount > 0 && product.rating > 0 && (
            <p className="m-0 mb-2 text-body text-[var(--text-muted-strong)]">
              <strong className="text-[20px] md:text-[22px] text-[var(--accent)] tabular-nums">{product.rating.toFixed(1)}</strong> · {product.reviewCount} đánh giá
            </p>
          )}
          <div className="flex flex-col">
            {reviews.map((review) => (
              <article key={review.id} className="border-b border-[var(--border-soft)] py-3">
                <div className="flex items-baseline justify-between gap-3">
                  <strong className="text-body text-[var(--text-primary)]">{review.reviewerName}</strong>
                  <span className="text-[14px] text-[var(--text-muted-strong)]">{review.date}</span>
                </div>
                <div className="my-1 flex gap-0.5 text-[var(--gold)]" role="img" aria-label={`${review.rating} sao`}>
                  {Array.from({ length: review.rating }).map((_, index) => (
                    <IconStar key={index} size={14} color="currentColor" />
                  ))}
                </div>
                <p className="m-0 text-body leading-[1.6] text-[var(--text-secondary)]">{review.body}</p>
              </article>
            ))}
          </div>
        </>
      )}
      <ReviewForm productId={product.id} />
    </section>
  )
}
