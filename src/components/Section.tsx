import type { ReactNode } from 'react'

type Space = 'sm' | 'md' | 'lg'
const PAD_TOP: Record<Space, string> = { sm: 'pt-14', md: 'pt-16', lg: 'pt-20' }
const PAD_BOTTOM: Record<Space, string> = { sm: 'pb-12', md: 'pb-16', lg: 'pb-20' }

interface SectionProps {
  id: string
  /** Small coloured label above the title (from the JSON), or the heading itself when title is absent */
  eyebrow?: string
  title?: string
  align?: 'left' | 'center'
  /** 'grouped' paints the light grey ground and turns `tile` surfaces white */
  tone?: 'plain' | 'grouped'
  /** Small chip rendered under the title, e.g. "예시 계좌" */
  badge?: ReactNode
  /** Short lines under the title */
  intro?: ReactNode
  children: ReactNode
  className?: string
  top?: Space
  bottom?: Space
}

export default function Section({
  id,
  eyebrow,
  title,
  align = 'left',
  tone = 'plain',
  badge,
  intro,
  children,
  className = '',
  top = 'md',
  bottom = 'md',
}: SectionProps) {
  const center = align === 'center'
  return (
    <section
      id={id}
      className={`relative px-6 ${tone === 'grouped' ? 'tone-grouped' : ''} ${PAD_TOP[top]} ${PAD_BOTTOM[bottom]} ${className}`}
      aria-labelledby={title ? `${id}-title` : undefined}
    >
      {(eyebrow || title || badge || intro) && (
        <header className={`relative z-20 mb-8 ${center ? 'text-center' : 'text-left'}`}>
          {eyebrow && (
            <p
              lang="en"
              className={title ? 'mb-1.5 text-subhead font-semibold tracking-[0.02em] text-accent' : 'font-serif text-title-1 text-ink'}
            >
              {eyebrow}
            </p>
          )}
          {title && (
            <h2 id={`${id}-title`} className="font-serif text-title-1 text-balance whitespace-pre-line text-ink">
              {title}
            </h2>
          )}
          {intro && <div className="mt-3 text-callout text-ink-muted">{intro}</div>}
          {badge && <div className={`mt-3 flex ${center ? 'justify-center' : ''}`}>{badge}</div>}
        </header>
      )}
      <div className="relative z-10">{children}</div>
    </section>
  )
}
