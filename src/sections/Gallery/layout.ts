import type { GalleryImage } from '@/config/types'

/** Mount only the front print and its neighbours, retaining their keys when they change positions. */
export function albumSlots(active: number, total: number) {
  if (!total) return []
  const slots = [{ index: active, position: 0 }]
  if (total > 1) slots.push({ index: (active + 1) % total, position: 1 })
  if (total > 2) slots.push({ index: (active + total - 1) % total, position: -1 })
  return slots
}

export function swipeStep(x: number, y: number, velocityX: number): number {
  if (Math.abs(y) >= Math.abs(x) || Math.abs(x) < 15) return 0
  if (Math.abs(x) < 45 && Math.abs(velocityX) < 420) return 0
  return x < 0 ? 1 : -1
}

export function toSlides(images: readonly GalleryImage[]) {
  return images.map(({ src, width, height, alt }) => ({ src, width, height, alt }))
}
