import { motion, useReducedMotion } from 'motion/react'
import { useId, useRef, type KeyboardEvent } from 'react'
import { SPRING_FAST } from '@/lib/motion'

interface SegmentedOption<T extends string> {
  value: T
  label: string
}

interface SegmentedProps<T extends string> {
  label: string
  value: T
  options: readonly SegmentedOption<T>[]
  onChange: (value: T) => void
  disabled?: boolean
}

const FOCUS_RING = 'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent-fill'

/**
 * Pill-shaped radiogroup (WAI-ARIA radio pattern): only the checked option is in the Tab
 * order, and Left/Right (or Up/Down) arrows move the selection and focus together.
 */
export default function Segmented<T extends string>({ label, value, options, onChange, disabled }: SegmentedProps<T>) {
  const labelId = useId()
  const groupRef = useRef<HTMLDivElement>(null)
  const reduce = useReducedMotion()
  const index = Math.max(0, options.findIndex((o) => o.value === value))

  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    const step = e.key === 'ArrowRight' || e.key === 'ArrowDown' ? 1 : e.key === 'ArrowLeft' || e.key === 'ArrowUp' ? -1 : 0
    if (step === 0 || disabled) return
    e.preventDefault()
    const nextIndex = (index + step + options.length) % options.length
    onChange(options[nextIndex].value)
    groupRef.current?.querySelectorAll<HTMLButtonElement>('[role="radio"]')[nextIndex]?.focus()
  }

  return (
    <div>
      <span id={labelId} className="mb-2 block px-1 text-subhead font-semibold text-ink">
        {label}
      </span>
      <div
        ref={groupRef}
        role="radiogroup"
        aria-labelledby={labelId}
        onKeyDown={onKeyDown}
        className={`relative grid auto-cols-fr grid-flow-col rounded-full bg-fill p-0.5 ${disabled ? 'opacity-50' : ''}`}
      >
        <motion.span
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0.5 left-0.5 rounded-full bg-bg shadow-[0_3px_8px_rgb(0_0_0/0.12),0_3px_1px_rgb(0_0_0/0.04),0_0_0_0.5px_rgb(0_0_0/0.04)]"
          style={{ width: `calc((100% - 4px) / ${options.length})` }}
          initial={false}
          animate={{ x: `${index * 100}%` }}
          transition={reduce ? { duration: 0 } : SPRING_FAST}
        />
        {options.map((option) => {
          const checked = option.value === value
          return (
            <button
              key={option.label}
              type="button"
              role="radio"
              aria-checked={checked}
              tabIndex={checked ? 0 : -1}
              disabled={disabled}
              onClick={() => onChange(option.value)}
              className={`pressable relative z-10 h-11 rounded-full text-subhead text-ink ${FOCUS_RING} ${
                checked ? 'font-semibold' : 'font-normal'
              }`}
            >
              {option.label}
            </button>
          )
        })}
      </div>
    </div>
  )
}
