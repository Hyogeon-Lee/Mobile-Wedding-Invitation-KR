import { useContext } from 'react'
import { motion, useReducedMotion } from 'motion/react'
import { celebrateAt } from '@/lib/celebrate'
import { ThemeContext } from '@/lib/theme'
import { useHeartIcon } from '@/lib/useHeartIcon'

export default function WeddingDay({ day, cheers, onCheer }: { day: number; cheers: number; onCheer: () => void }) {
  const heart = useHeartIcon()
  const classic = useContext(ThemeContext) === 'bride'
  const reduce = useReducedMotion()
  return (
    <button
      type="button"
      className="pressable relative -mx-1 inline-grid size-[44px] place-items-center rounded-full focus-visible:outline-2 focus-visible:outline-accent"
      aria-label={`${day}일 결혼식 축하하기`}
      onClick={(event) => {
        if (!classic) void celebrateAt(event.currentTarget)
        onCheer()
      }}
    >
      {classic ? (
        <span className="absolute size-9 rounded-full bg-accent" />
      ) : (
        <svg viewBox="0 0 40 36" className="absolute w-[40px]" fill="#c23650" aria-hidden="true">
          <path d="M4 0h11v3h3v3h4V3h3V0h11v4h4v16h-4v4h-4v4h-4v4h-4v4h-8v-4h-4v-4H8v-4H4v-4H0V4h4z" />
        </svg>
      )}
      <span className="relative pb-0.5 font-semibold text-white">{day}</span>
      {cheers > 0 && (classic ? [-1, 0, 1] : [0]).map((direction) => (
        <motion.img
          key={`${cheers}-${direction}`}
          src={heart}
          alt=""
          className="pointer-events-none absolute z-10 w-4"
          initial={reduce ? { opacity: 0, x: direction * 18, y: -32 } : { opacity: 0, y: -12 }}
          animate={reduce
            ? { opacity: [0, 1, 0] }
            : { opacity: [0, 1, 1, 0], x: direction * 28, y: direction ? -66 : -88, rotate: direction * 20 }}
          transition={{ duration: 0.85, ease: 'easeOut' }}
        />
      ))}
    </button>
  )
}
