import type { ButtonHTMLAttributes, AnchorHTMLAttributes, ReactNode } from 'react'

type Variant = 'primary' | 'outline' | 'ghost'
type Size = 'sm' | 'md'

const base =
  'pressable inline-flex items-center justify-center gap-2 rounded-full font-medium select-none ' +
  'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent disabled:opacity-50'
const variants: Record<Variant, string> = {
  // Under prefers-contrast: more every other control gets a visible edge, so the pale fill gets one too
  primary:
    'bg-accent-tint text-accent-deep hover:bg-accent-tint-hover active:bg-accent-tint-active contrast-more:shadow-[inset_0_0_0_1px_var(--color-line)]',
  outline:
    'bg-[rgb(55_118_86/0.08)] text-ink hover:bg-[rgb(55_118_86/0.12)] active:bg-[rgb(55_118_86/0.16)] contrast-more:shadow-[inset_0_0_0_1px_var(--color-line)]',
  ghost: 'text-ink-muted hover:text-ink active:bg-ink/5 active:text-ink',
}
const sizes: Record<Size, string> = {
  sm: 'h-11 px-4 text-[0.875rem]',
  md: 'h-12 px-6 text-[0.9375rem]',
}

interface CommonProps {
  variant?: Variant
  size?: Size
  className?: string
  children: ReactNode
}

type ButtonProps = CommonProps & ButtonHTMLAttributes<HTMLButtonElement> & { href?: undefined }
type AnchorProps = CommonProps & AnchorHTMLAttributes<HTMLAnchorElement> & { href: string }

export default function Button(props: ButtonProps | AnchorProps) {
  const { variant = 'outline', size = 'md', className = '', children } = props
  const cls = `${base} ${variants[variant]} ${sizes[size]} ${className}`
  if (props.href !== undefined) {
    const { variant: _v, size: _s, className: _c, children: _ch, ...rest } = props as AnchorProps
    return (
      <a className={cls} {...rest}>
        {children}
      </a>
    )
  }
  const { variant: _v, size: _s, className: _c, children: _ch, ...rest } = props as ButtonProps
  return (
    <button type="button" className={cls} {...rest}>
      {children}
    </button>
  )
}
