import type { MouseEventHandler } from 'react'
import { Calendar } from 'pixelarticons/react/Calendar.js'
import { MapPin } from 'pixelarticons/react/MapPin.js'
import { MailOpen } from 'pixelarticons/react/MailOpen.js'
import './quick-links.css'

const shortcuts = {
  calendar: { icon: Calendar, label: '예식 일시' },
  location: { icon: MapPin, label: '오시는 길' },
  rsvp: { icon: MailOpen, label: '참석 여부' },
}

export type QuickSection = keyof typeof shortcuts

export default function QuickLinks({ sections, onNavigate }: { sections: QuickSection[]; onNavigate?: MouseEventHandler<HTMLAnchorElement> }) {
  if (!sections.length) return null

  return (
    <ul className="quick-links">
      {sections.map((id) => {
        const { icon: Icon, label } = shortcuts[id]
        return (
          <li key={id}>
            <a href={`#${id}`} onClick={onNavigate}>
              <Icon aria-hidden="true" />
              {label}
            </a>
          </li>
        )
      })}
    </ul>
  )
}
