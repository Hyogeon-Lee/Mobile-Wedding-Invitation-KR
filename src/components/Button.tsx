import type { ButtonHTMLAttributes, AnchorHTMLAttributes, ReactNode } from 'react'

/** filled: one primary action per block. gray: secondary actions (grey capsule, tinted label). plain: text-only. */
type Variant = 'filled' | 'gray' | 'plain'
type Size = 'sm' | 'md'

const base =
  'pressable inline-flex items-center justify-center gap-1.5 rounded-full font-semibold select-none ' +
  'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent-fill disabled:opacity-40'
const variants: Record<Variant, string> = {
  filled: 'bg-accent-fill text-white hover:bg-accent-fill-hover active:bg-accent-fill-active',
  // Under prefers-contrast: more the grey capsule also gets an edge
  gray: 'bg-fill text-accent hover:bg-fill-strong active:bg-fill-strong contrast-more:shadow-[inset_0_0_0_1px_var(--color-line)]',
  plain: 'text-accent hover:bg-fill active:bg-fill',
}
const sizes: Record<Size, string> = {
  sm: 'h-11 px-4 text-subhead',
  md: 'h-12 px-6 text-headline',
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
  const { variant = 'gray', size = 'md', className = '', children } = props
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
