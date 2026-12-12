import { wedding } from '@/config/wedding'
import { toKstParts } from '@/lib/date'

export default function Postmark() {
  const { event, calendar } = wedding
  if (event.datePlaceholder) return null
  const { year, month, day } = toKstParts(event.startsAt)
  const date = [year, month, day].map((n) => String(n).padStart(2, '0')).join('.')
  return (
    <svg className="postmark" viewBox="0 0 160 112" fill="none" aria-hidden="true">
      <defs>
        <path id="stamp-top" d="M17 56a39 39 0 1 1 78 0" />
        <path id="stamp-bottom" d="M10 56a46 46 0 0 0 92 0" />
      </defs>
      <g stroke="currentColor" strokeWidth="1.6">
        <circle cx="56" cy="56" r="52" />
        <circle cx="56" cy="56" r="34" />
        {[40, 51, 62].map((y) => (
          <path key={y} d={`M102 ${y}c19 -13 34 15 56 1`} />
        ))}
      </g>
      <g fill="currentColor" textAnchor="middle" fontFamily="Arial, sans-serif" fontSize="10.5" fontWeight="600" letterSpacing="1.2">
        <text><textPath href="#stamp-top" startOffset="50%">{calendar.eyebrow.toUpperCase()}</textPath></text>
        <text fontSize="13" letterSpacing="2"><textPath href="#stamp-bottom" startOffset="50%">{date}</textPath></text>
        <circle cx="13" cy="57" r="2.3" />
        <circle cx="99" cy="57" r="2.3" />
        <path d="M56 79c-2-5-23-16-23-31 0-15 17-17 23-3 8-15 25-12 23 2-2 13-18 22-23 32Z" />
      </g>
    </svg>
  )
}
