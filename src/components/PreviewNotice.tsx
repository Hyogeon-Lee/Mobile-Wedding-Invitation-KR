import type { ReactNode } from 'react'

export default function PreviewNotice({ children, className = '' }: { children: ReactNode; className?: string }) {
  return (
    <p role="note" className={`text-center ${className}`}>
      <span className="inline-block rounded-full bg-fill px-3.5 py-1 text-footnote text-ink-muted">
        {children}
      </span>
    </p>
  )
}
