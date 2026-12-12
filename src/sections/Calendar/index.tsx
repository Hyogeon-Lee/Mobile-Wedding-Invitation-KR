import { useContext, useState } from 'react'
import ThemeIcon from '@/components/ThemeIcon'
import { motion, useReducedMotion } from 'motion/react'
import WeddingDay from '@/components/WeddingDay'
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
      <ThemeIcon name="calendar" size={18} strokeWidth={1.6} />
      캘린더에 추가
    </Button>
  )
}

export default function Calendar() {
  const { couple, event } = wedding
  const { startsAt, datePlaceholder } = event
  const target = toKstParts(startsAt)
  const days = useDaysUntil(startsAt)
  const [beforeHeart, afterHeart] = ddaySentence({
    groom: couple.groom.name, bride: couple.bride.name, days, placeholder: datePlaceholder,
  }).split('♥')
  const weeks = calendarWeeks(target.year, target.month)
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
        {!classic && !datePlaceholder && <p className="date-hint">{target.day}일 하트를 눌러 축하해 주세요</p>}
        {datePlaceholder && <p className="mt-4 text-[0.9375rem] text-ink-muted">일정 확정 전 예시 달력</p>}
      </Reveal>
      <Reveal delay={REVEAL_STEP} className={`mx-auto mt-5 max-w-[340px] text-center ${classic ? 'border-t border-line pt-6' : 'pt-2'}`}>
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
          {beforeHeart}<span className="text-[#c23650]">♥</span>{afterHeart}
        </p>
        <SaveDate />
      </Reveal>
    </Section>
  )
}
