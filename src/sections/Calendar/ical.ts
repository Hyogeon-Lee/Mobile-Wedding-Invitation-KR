import type { WeddingConfig } from '@/config/types'

type WeddingDetails = Pick<WeddingConfig, 'event' | 'couple'>

function escapeText(text: string) {
  return text.replace(/[\\,;]/g, '\\$&').replace(/\r\n?|\n/g, '\\n')
}

function utc(date: Date) {
  return date.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}Z$/, 'Z')
}

// RFC 5545 counts bytes, including the space that starts a continuation line.
function fold(line: string) {
  const encoder = new TextEncoder()
  let length = 0
  let result = ''
  for (const char of line) {
    const size = encoder.encode(char).length
    if (length + size > 75) {
      result += '\r\n '
      length = 1
    }
    result += char
    length += size
  }
  return result
}

export function weddingCalendar({ event, couple }: WeddingDetails, now = new Date()): string | null {
  if (event.datePlaceholder) return null
  const starts = utc(new Date(event.startsAt))
  const names = `${couple.groom.name} ♥ ${couple.bride.name}`
  const address = event.address.replace(/\s+/g, ' ').trim()
  const location = [event.venueName, event.hall, address].filter((s) => s.trim()).join(' ')
  return [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Mobile Wedding Invitation//KR',
    'BEGIN:VEVENT',
    `UID:${starts}-${encodeURIComponent(names)}@wedding.invalid`,
    `DTSTAMP:${utc(now)}`,
    `DTSTART:${starts}`,
    `SUMMARY:${escapeText(names)} 결혼식`,
    `LOCATION:${escapeText(location)}`,
    'END:VEVENT',
    'END:VCALENDAR',
    '',
  ].map(fold).join('\r\n')
}
