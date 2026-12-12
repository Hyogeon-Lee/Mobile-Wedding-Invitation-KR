import { useContext, useState } from 'react'
import { CalendarPlus } from 'lucide-react'
import { motion, useReducedMotion } from 'motion/react'
import { useHeartIcon } from '@/lib/useHeartIcon'
import Button from '@/components/Button'
import Mascot from '@/components/Mascot'
import Reveal from '@/components/Reveal'
import Section from '@/components/Section'
import { wedding } from '@/config/wedding'
import { WEEKDAYS_KO, formatDday, toKstParts } from '@/lib/date'
import { ThemeContext } from '@/lib/theme'
import { haptic } from '@/lib/haptic'
import { REVEAL_STEP } from '@/lib/motion'
import { useDaysUntil } from '@/lib/useDaysUntil'
import { calendarTitle, ddaySentence, monthLabel } from './format'
import { calendarWeeks, isWeddingCell } from './grid'
import { weddingCalendar } from './ical'

function SaveDate() {
  const [content] = useState(() => weddingCalendar(wedding))
  if (!content) return null
  const href = `data:text/calendar;charset=utf-8,${encodeURIComponent(content)}`
  return (
    <Button href={href} download="wedding.ics" className="mt-5">
      <CalendarPlus size={18} strokeWidth={1.6} aria-hidden="true" />
      캘린더에 추가
    </Button>
  )
}

function WeddingDay({ day, cheers, onCheer }: { day: number; cheers: number; onCheer: () => void }) {
  const heart = useHeartIcon()
  const classic = useContext(ThemeContext) === 'bride'
  const reduce = useReducedMotion()
  return (
    <button
      type="button"
      className="pressable relative -mx-1 inline-grid size-[44px] place-items-center rounded-full focus-visible:outline-2 focus-visible:outline-accent"
      aria-label={`${day}일 결혼식 축하하기`}
      onClick={onCheer}
    >
      {classic ? (
        <span className="absolute size-9 rounded-full bg-accent" />
      ) : (
        <svg viewBox="0 0 40 36" className="absolute w-[40px] fill-current text-accent" aria-hidden="true">
          <path d="M4 0h11v3h3v3h4V3h3V0h11v4h4v16h-4v4h-4v4h-4v4h-4v4h-8v-4h-4v-4H8v-4H4v-4H0V4h4z" />
        </svg>
      )}
      <span className="relative pb-0.5 font-semibold text-white">{day}</span>
      {cheers > 0 && [-1, 0, 1].map((direction) => (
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

export default function Calendar() {
  const { couple, event } = wedding
  const { startsAt, datePlaceholder } = event
  const target = toKstParts(startsAt)
  const weeks = calendarWeeks(target.year, target.month)
  const days = useDaysUntil(startsAt)
  const [cheers, setCheers] = useState(0)
  const classic = useContext(ThemeContext) === 'bride'
  const reduce = useReducedMotion()
  const jump = cheers && !reduce ? { y: [0, -15, 0, -5, 0] } : undefined

  function celebrate() {
    haptic()
    setCheers((n) => n + 1)
  }

  return (
    <Section id="calendar" eyebrow={wedding.calendar.eyebrow} title={calendarTitle(event)}>
      <Reveal className="mx-auto max-w-[340px] text-center">
        <table className="w-full table-fixed border-collapse">
          <caption className="sr-only">{monthLabel(target.year, target.month, datePlaceholder)}</caption>
          <thead>
            <tr className="border-b border-line">
              {WEEKDAYS_KO.map((w, i) => (
                <th
                  key={w}
                  scope="col"
                  abbr={`${w}요일`}
                  className={`pb-3 text-[0.875rem] font-normal ${i === 0 ? 'text-accent' : 'text-ink-muted'}`}
                >
                  {w}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {weeks.map((week, wi) => (
              <tr key={wi}>
                {week.map((day, di) => (
                  <td key={di} className="h-11 text-[0.9375rem] leading-none tabular-nums first:text-accent">
                    {day !== null && isWeddingCell(day, target.day, datePlaceholder)
                      ? <WeddingDay day={day} cheers={cheers} onCheer={celebrate} />
                      : day}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
        {datePlaceholder && <p className="mt-4 text-[0.9375rem] text-ink-muted">일정 확정 전 예시 달력</p>}
      </Reveal>
      <Reveal delay={REVEAL_STEP} className="mx-auto mt-5 max-w-[340px] border-t border-line pt-6 text-center">
        <div className="flex items-end justify-center gap-5" key={cheers}>
          {!classic && (
            <motion.div animate={jump} transition={{ duration: 0.55 }}>
              <Mascot pose="cheer" animal="seal" className="w-14" />
            </motion.div>
          )}
          <p className="font-display text-[2.5rem] leading-none tabular-nums lining-nums">
            {formatDday(days, datePlaceholder)}
          </p>
          {!classic && (
            <motion.div animate={jump} transition={{ delay: 0.12, duration: 0.55 }}>
              <Mascot pose="cheer" animal="squirrel" className="w-12" />
            </motion.div>
          )}
        </div>
        <p className="mt-4 text-[0.9375rem] leading-[1.8]">
          {ddaySentence({ groom: couple.groom.name, bride: couple.bride.name, days, placeholder: datePlaceholder })}
        </p>
        <SaveDate />
      </Reveal>
    </Section>
  )
}
