import { describe, expect, it } from 'vitest'
import { weddingCalendar } from './ical'

const details = {
  couple: { groom: { name: '홍신랑', relation: '아들' }, bride: { name: '김신부', relation: '딸' } },
  event: {
    datePlaceholder: false,
    startsAt: '2027-01-01T08:30:00+09:00',
    venueName: '서울 예식장',
    hall: '그랜드홀',
    address: '서울특별시 강남구\n테헤란로 123',
    coords: { lat: 37, lng: 127 },
  },
}

describe('weddingCalendar', () => {
  it('skips unconfirmed dates', () => {
    expect(weddingCalendar({ ...details, event: { ...details.event, datePlaceholder: true } })).toBeNull()
  })

  it('exports the KST instant in UTC and preserves the same UID between downloads', () => {
    const first = weddingCalendar(details, new Date('2026-11-01T12:34:56.789Z'))!
    const later = weddingCalendar(details, new Date('2026-12-25T00:00:00Z'))!
    const unfolded = first.replaceAll('\r\n ', '')
    expect(unfolded).toContain('DTSTART:20261231T233000Z\r\n')
    expect(unfolded).toContain('DTSTAMP:20261101T123456Z\r\n')
    expect(unfolded).toContain('SUMMARY:홍신랑 ♥ 김신부 결혼식\r\n')
    expect(unfolded).toContain('LOCATION:서울 예식장 그랜드홀 서울특별시 강남구 테헤란로 123\r\n')
    const uid = unfolded.match(/^UID:.+$/m)?.[0]
    expect(uid).toBeTruthy()
    expect(later.replaceAll('\r\n ', '')).toContain(uid)
    expect(first.endsWith('END:VEVENT\r\nEND:VCALENDAR\r\n')).toBe(true)
  })

  it('escapes punctuation, prevents injected lines and folds Korean at UTF-8 boundaries', () => {
    const address = '서울시 강남구 '.repeat(7) + '123'
    const event = { ...details.event, venueName: '가,나;다\\라\r\nSUMMARY:hello', hall: '', address }
    const ics = weddingCalendar({ ...details, event })!
    const lines = ics.split('\r\n')
    for (const line of lines) expect(new TextEncoder().encode(line).length).toBeLessThanOrEqual(75)
    expect(lines.filter((line) => line.startsWith('SUMMARY:'))).toHaveLength(1)
    expect(ics.replaceAll('\r\n ', '')).toContain('LOCATION:가\\,나\\;다\\\\라\\nSUMMARY:hello ' + address)
  })
})
