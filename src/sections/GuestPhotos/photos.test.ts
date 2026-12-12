import { describe, expect, it } from 'vitest'
import { parseWindow, phaseAt, uploadError, validEndpoint } from './api'
import { fit, inputError, MAX_INPUT } from './prepare'

const opensAt = Date.parse('2027-06-27T14:00:00+09:00')
const closesAt = Date.parse('2027-07-11T14:00:00+09:00')
const status = { ok: true, now: opensAt, opensAt, closesAt, requiresCode: false }

describe('guest photos', () => {
  it('only accepts a deployed Apps Script URL', () => {
    const prefix = 'https://script.google.com/macros/s/demo-ID_1/'
    expect(validEndpoint(prefix + 'exec')).toBe(true)
    for (const url of ['', prefix + 'dev', prefix + 'exec?test', prefix.replace('https:', 'http:') + 'exec',
      prefix.replace('.com/', '.com.example.org/') + 'exec']) expect(validEndpoint(url)).toBe(false)
  })

  it('uses a half-open window with an authoritative server clock', () => {
    const schedule = parseWindow(status)
    expect(phaseAt(schedule, opensAt - 1)).toBe('before')
    expect(phaseAt(schedule, opensAt)).toBe('open')
    expect(phaseAt(schedule, closesAt - 1)).toBe('open')
    expect(phaseAt(schedule, closesAt)).toBe('closed')
  })

  it('rejects incomplete schedules, invalid dates, and failed responses', () => {
    for (const fields of [{ ok: false }, { now: NaN }, { closesAt: opensAt }, { opensAt: '0' }, { requiresCode: 0 }]) {
      expect(() => parseWindow({ ...status, ...fields })).toThrow()
    }
  })

  it('requires explicit success and never displays raw server errors', () => {
    expect(uploadError({ ok: true })).toBeNull()
    expect(uploadError({ ok: false, error: 'code' })).toContain('코드')
    for (const result of [null, '', { ok: 'true' }, { ok: false, error: 'private folder' }, { error: 'constructor' }]) {
      expect(uploadError(result)).toContain('확인하지 못했어요')
    }
  })

  it('bounds the long edge without stretching or enlarging an image', () => {
    expect(fit(4032, 3024)).toEqual([2560, 1920])
    expect(fit(3024, 4032)).toEqual([1920, 2560])
    expect(fit(1024, 800)).toEqual([1024, 800])
    expect(fit(1000, 1000, 280)).toEqual([280, 280])
  })

  it('rejects empty, oversized and non-photo inputs', () => {
    const f = { type: 'image/jpeg', name: 'guest.jpg', size: MAX_INPUT }
    expect(inputError(f)).toBeNull()
    expect(inputError({ ...f, type: '', name: 'photo.HEIC' })).toBeNull()
    for (const patch of [{ size: 0 }, { size: MAX_INPUT + 1 }, { type: 'text/html' }, { type: 'image/svg+xml' }]) {
      expect(inputError({ ...f, ...patch })).toBeTruthy()
    }
  })
})
