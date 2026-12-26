'use client'

import { useId, useState } from 'react'
import { PDP_COPY } from '@/lib/content-data'
import { submitReview } from '@/lib/storefront-api'

type ReviewFormErrors = { name?: string; rating?: string; body?: string }

const fieldClass =
  'box-border w-full rounded-[6px] border border-[var(--border-control)] bg-[var(--bg-card)] px-3 py-2.5 font-body text-body text-[var(--text-primary)]'
const errorClass = 'm-0 text-[14px] text-[var(--accent)]'

// Collapsed by default under the reviews, titled with the existing form title.
export function ReviewForm({ productId }: { productId: string }) {
  const idPrefix = useId()
  const [reviewerName, setReviewerName] = useState('')
  const [rating, setRating] = useState(0)
  const [content, setContent] = useState('')
  const [errors, setErrors] = useState<ReviewFormErrors>({})
  const [sending, setSending] = useState(false)
  const [status, setStatus] = useState<'idle' | 'success' | 'error'>('idle')

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (sending) return

    const nextErrors: ReviewFormErrors = {}
    if (!reviewerName.trim()) nextErrors.name = 'Vui lòng nhập tên'
    if (rating < 1) nextErrors.rating = 'Vui lòng chọn số sao'
    if (content.trim().length < 10) nextErrors.body = 'Nội dung tối thiểu 10 ký tự'
    setErrors(nextErrors)
    setStatus('idle')
    if (Object.keys(nextErrors).length > 0) return

    setSending(true)
    const ok = await submitReview(productId, { reviewerName: reviewerName.trim(), rating, body: content.trim() })
    setSending(false)

    if (ok) {
      setReviewerName('')
      setRating(0)
      setContent('')
      setStatus('success')
    } else {
      setStatus('error')
    }
  }

  return (
    <details className="dd-card mt-4">
      <summary className="flex min-h-11 cursor-pointer list-none items-center justify-between gap-3 px-3 text-body font-semibold [&::-webkit-details-marker]:hidden">
        {PDP_COPY.reviewFormTitle}
        <span aria-hidden="true" className="text-[var(--accent)]">
          +
        </span>
      </summary>
      <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-4 px-3 pt-2 pb-4">
        <div className="flex flex-col gap-1.5">
          <label htmlFor={`${idPrefix}-name`} className="text-body text-[var(--text-secondary)]">
            Tên của bạn
          </label>
          <input
            id={`${idPrefix}-name`}
            type="text"
            value={reviewerName}
            onChange={(e) => {
              setReviewerName(e.target.value)
              setErrors((prev) => ({ ...prev, name: undefined }))
            }}
            aria-invalid={Boolean(errors.name)}
            aria-describedby={errors.name ? `${idPrefix}-name-error` : undefined}
            className={fieldClass}
          />
          {errors.name && (
            <p id={`${idPrefix}-name-error`} className={errorClass}>
              {errors.name}
            </p>
          )}
        </div>

        <div className="flex flex-col gap-1.5">
          <span id={`${idPrefix}-rating-label`} className="text-body text-[var(--text-secondary)]">
            Số sao
          </span>
          <div
            role="group"
            aria-labelledby={`${idPrefix}-rating-label`}
            aria-describedby={errors.rating ? `${idPrefix}-rating-error` : undefined}
            className="flex gap-1"
          >
            {[1, 2, 3, 4, 5].map((star) => (
              <button
                key={star}
                type="button"
                aria-label={`${star} sao`}
                aria-pressed={rating === star}
                onClick={() => {
                  setRating(star)
                  setErrors((prev) => ({ ...prev, rating: undefined }))
                }}
                className="h-11 w-11 cursor-pointer border-0 bg-transparent p-0 text-[22px] md:text-[26px] leading-none"
                style={{ color: star <= rating ? 'var(--gold)' : 'var(--border)' }}
              >
                ★
              </button>
            ))}
          </div>
          {errors.rating && (
            <p id={`${idPrefix}-rating-error`} className={errorClass}>
              {errors.rating}
            </p>
          )}
        </div>

        <div className="flex flex-col gap-1.5">
          <label htmlFor={`${idPrefix}-body`} className="text-body text-[var(--text-secondary)]">
            Nội dung đánh giá
          </label>
          <textarea
            id={`${idPrefix}-body`}
            rows={4}
            value={content}
            onChange={(e) => {
              setContent(e.target.value)
              setErrors((prev) => ({ ...prev, body: undefined }))
            }}
            aria-invalid={Boolean(errors.body)}
            aria-describedby={errors.body ? `${idPrefix}-body-error` : undefined}
            className={`${fieldClass} resize-y`}
          />
          {errors.body && (
            <p id={`${idPrefix}-body-error`} className={errorClass}>
              {errors.body}
            </p>
          )}
        </div>

        {status === 'success' && (
          <p role="status" className="m-0 text-body text-[var(--text-secondary)]">
            Cảm ơn bạn! Đánh giá sẽ hiển thị sau khi được duyệt.
          </p>
        )}
        {status === 'error' && (
          <p role="alert" className={errorClass}>
            Không gửi được đánh giá, vui lòng thử lại.
          </p>
        )}

        <button type="submit" disabled={sending} className="dd-btn dd-btn-solid h-12">
          Gửi đánh giá
        </button>
      </form>
    </details>
  )
}
