import { useState } from 'react'
import { animate, useReducedMotion } from 'motion/react'
import type { GalleryImage } from '@/config/types'
import { PHOTO_TRANSITION } from '@/lib/motion'

interface PhotoProps {
  photo: GalleryImage
  className?: string
  loading?: 'lazy' | 'eager'
  fetchPriority?: 'high' | 'low' | 'auto'
  onFirstLoad?: () => void
}

/** Keep the old photo opaque until the new one has loaded and fully covered it. */
export default function PhotoFade(props: PhotoProps) {
  const reduce = useReducedMotion()
  const [current, setCurrent] = useState(props)
  const [fading, setFading] = useState<PhotoProps | null>(null)

  // Finish a dissolve already in progress, then go straight to the latest request.
  const next = fading ?? props
  const frames = current.photo.src === next.photo.src ? [current] : [current, next]

  async function reveal(layer: HTMLElement) {
    if (!reduce) {
      setFading(next)
      await animate(layer, { opacity: [0, 1] }, PHOTO_TRANSITION)
    }
    setCurrent(next)
    setFading(null)
  }

  return (
    <div className="relative size-full">
      {frames.map((frame, i) => (
        <div
          key={frame.photo.src}
          className={`absolute inset-0 flex items-center bg-white ${i ? 'opacity-0' : ''}`}
          aria-hidden={i !== (fading ? 1 : 0) || undefined}
          onLoadCapture={i === 0 ? frame.onFirstLoad : (event) => reveal(event.currentTarget)}
          onErrorCapture={i === 0 ? frame.onFirstLoad : undefined}
        >
          <img
            {...frame.photo}
            loading={frame.loading}
            fetchPriority={frame.fetchPriority}
            className={frame.className ?? 'size-full object-cover'}
          />
        </div>
      ))}
    </div>
  )
}
