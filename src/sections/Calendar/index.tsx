import { useEffect, useState } from 'react'
import Reveal from '@/components/Reveal'
import Section from '@/components/Section'
import { wedding } from '@/config/wedding'
import { WEEKDAYS_KO, daysUntil, formatDday, toKstParts } from '@/lib/date'
import { REVEAL_STEP } from '@/lib/motion'
import { calendarTitle, ddaySentence, monthLabel } from './format'
import { calendarWeeks, isWeddingCell } from './grid'

const REFRESH_MS = 60_000

export default function Calendar() {
  const { couple, event } = wedding
  const { startsAt, datePlaceholder } = event
  const target = toKstParts(startsAt)
  const weeks = calendarWeeks(target.year, target.month)

  const [days, setDays] = useState(() => daysUntil(startsAt))
  useEffect(() => {
    const refresh = () => setDays(daysUntil(startsAt))
    refresh()
    const id = window.setInterval(refresh, REFRESH_MS)
    // In-app browsers pause timers in the background, so recompute when the tab returns
    const onVisibility = () => {
      if (document.visibilityState === 'visible') refresh()
    }
    document.addEventListener('visibilitychange', onVisibility)
    return () => {
      window.clearInterval(id)
      document.removeEventListener('visibilitychange', onVisibility)
    }
  }, [startsAt])

  return (
    <Section id="calendar" tone="grouped" eyebrow={wedding.calendar.eyebrow} title={calendarTitle(event)}>
      <Reveal className="tile px-3 pt-5 pb-3">
        <table className="w-full table-fixed border-collapse">
          <caption className="caption-top px-2 pb-3 text-left font-serif text-title-3 text-ink">
            {monthLabel(target.year, target.month, datePlaceholder)}
          </caption>
          <thead>
            <tr>
              {WEEKDAYS_KO.map((w, i) => (
                <th
                  key={w}
                  scope="col"
                  abbr={`${w}요일`}
                  className={`pb-2 text-center text-footnote font-semibold ${i === 0 ? 'text-red' : 'text-ink-muted'}`}
                >
                  {w}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {weeks.map((week, wi) => (
              <tr key={wi}>
                {week.map((day, di) => {
                  const isWedding = isWeddingCell(day, target.day, datePlaceholder)
                  return (
                    <td key={di} className="py-0.5 text-center text-body leading-none tabular-nums text-ink">
                      {day !== null && !isWedding && (
                        <span
                          className={`inline-flex aspect-square w-10 max-w-full items-center justify-center rounded-full ${di === 0 ? 'text-red' : ''}`}
                        >
                          {day}
                        </span>
                      )}
                      {isWedding && (
                        <span className="inline-flex aspect-square w-10 max-w-full items-center justify-center rounded-full bg-accent-fill font-semibold text-white">
                          {day}
                          <span className="sr-only"> 결혼식</span>
                        </span>
                      )}
                    </td>
                  )
                })}
              </tr>
            ))}
          </tbody>
        </table>
        {datePlaceholder && <p className="mt-2 text-center text-subhead text-ink-muted">일정 확정 전 예시 달력</p>}
      </Reveal>

      <Reveal delay={REVEAL_STEP} className="tile mt-3 px-6 py-7 text-center">
        <p className="font-display text-[3.25rem] leading-none font-medium tracking-[-0.01em] lining-nums text-accent-fill">
          {formatDday(days, datePlaceholder)}
        </p>
        <p className="mt-3 text-subhead text-ink-muted">
          {ddaySentence({ groom: couple.groom.name, bride: couple.bride.name, days, placeholder: datePlaceholder })}
        </p>
      </Reveal>
    </Section>
  )
}
