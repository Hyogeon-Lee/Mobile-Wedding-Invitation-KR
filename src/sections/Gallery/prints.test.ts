import { describe, expect, it } from 'vitest'
import { pickFour } from './prints'

describe('photo booth', () => {
  it('prints four different photos without reordering the album', () => {
    const photos = Object.freeze([1, 2, 3, 4, 5, 6])
    const picks = pickFour(photos)
    expect(picks).toHaveLength(4)
    expect(new Set(picks).size).toBe(4)
    for (const photo of picks) expect(photos).toContain(photo)
  })

  it('can only pick available images', () => {
    expect(pickFour([])).toEqual([])
    expect(pickFour(['one'])).toEqual(['one'])
  })
})
