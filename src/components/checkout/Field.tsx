import type { InputHTMLAttributes, TextareaHTMLAttributes } from 'react'

const BASE =
  'w-full rounded-[6px] border border-[var(--border-control)] bg-[var(--bg-card)] px-3 text-[16px] font-normal text-[var(--text-primary)] outline-none focus-visible:border-[var(--accent)] focus-visible:shadow-[0_0_0_3px_var(--accent-subtle)]'
const ERROR = 'border-[var(--accent)] shadow-[0_0_0_3px_var(--accent-subtle)]'

type Common = { id: string; label: string; hint?: string; error?: string; span?: boolean }

type FieldProps = Common &
  (({ area?: false } & InputHTMLAttributes<HTMLInputElement>) | ({ area: true } & TextareaHTMLAttributes<HTMLTextAreaElement>))

// Labelled input (48px) or textarea. Hint and error are linked with aria-describedby.
export function Field(props: FieldProps) {
  const { id, label, hint, error, span, area, ...rest } = props
  const describedBy = [hint ? `${id}-hint` : '', error ? `${id}-error` : ''].filter(Boolean).join(' ') || undefined
  const common = { id, 'aria-describedby': describedBy, 'aria-invalid': !!error }
  return (
    <div className={`flex min-w-0 flex-col gap-1 ${span ? 'md:col-span-2' : ''}`}>
      <label htmlFor={id} className="text-[16px] font-semibold">
        {label}
      </label>
      {area ? (
        <textarea {...common} {...(rest as TextareaHTMLAttributes<HTMLTextAreaElement>)} className={`${BASE} h-[72px] resize-y py-3 ${error ? ERROR : ''}`} />
      ) : (
        <input {...common} {...(rest as InputHTMLAttributes<HTMLInputElement>)} className={`${BASE} h-12 ${error ? ERROR : ''}`} />
      )}
      {hint && (
        <span id={`${id}-hint`} className="text-[14px] leading-5 text-[var(--text-secondary)]">
          {hint}
        </span>
      )}
      {error && (
        <p id={`${id}-error`} role="alert" className="m-0 text-[14px] font-semibold leading-5 text-[var(--accent)]">
          {error}
        </p>
      )}
    </div>
  )
}
