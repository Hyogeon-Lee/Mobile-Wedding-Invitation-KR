import { describe, expect, it } from 'vitest'
import { albumSlots, swipeStep, toSlides } from './layout'

describe('albumSlots', () => {
  it('wraps around the album and only mounts the active photo and neighbours', () => {
    expect(albumSlots(0, 31)).toEqual([
      { index: 0, position: 0 },
      { index: 1, position: 1 },
      { index: 30, position: -1 },
    ])
    expect(albumSlots(30, 31).map(({ index }) => index)).toEqual([30, 0, 29])
  })

  it('does not duplicate photos in short albums', () => {
    expect(albumSlots(0, 0)).toEqual([])
    expect(albumSlots(0, 1)).toEqual([{ index: 0, position: 0 }])
    expect(albumSlots(1, 2).map(({ index }) => index)).toEqual([1, 0])
  })
})

describe('swipeStep', () => {
  it('ignores taps, tiny movements and vertical scrolling', () => {
    expect(swipeStep(0, 0, 0)).toBe(0)
    expect(swipeStep(12, 1, 900)).toBe(0)
    expect(swipeStep(-60, 125, 700)).toBe(0)
    expect(swipeStep(23, 0, 45)).toBe(0)
  })
  it('pages a single photo on a short flick or deliberate swipe', () => {
    expect(swipeStep(-25, 5, -600)).toBe(1)
    expect(swipeStep(68, 12, 0)).toBe(-1)
  })
})

describe('toSlides', () => {
  const image = { src: '/assets/01-abc.jpg', width: 1200, height: 1500, alt: '사진 1' }
  it('keeps the URL, intrinsic size and alt text', () => {
    expect(toSlides([image])).toEqual([image])
  })
})
