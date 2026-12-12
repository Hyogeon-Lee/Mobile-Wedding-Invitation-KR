import { useRef } from 'react'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import { animate, motion, useMotionValue, useReducedMotion, useTransform } from 'motion/react'
import heart from '@/art/heart.svg'
import type { GalleryImage } from '@/config/types'
import { haptic } from '@/lib/haptic'
import { SPRING_FAST } from '@/lib/motion'
import { albumSlots, swipeStep } from './layout'
import './album.css'

interface StackProps {
  images: GalleryImage[]
  active: number
  busy: boolean
  onChange: (index: number) => void
  onOpen: () => void
}

export default function PhotoStack({ images, active, busy, onChange, onOpen }: StackProps) {
  const dragged = useRef(false)
  const offset = useMotionValue(0)
  const tilt = useTransform(offset, [-140, 0, 140], [-11, 0, 11])
  const reduce = useReducedMotion()
  const canTurn = images.length > 1

  function turn(step: number) {
    if (!canTurn || busy || !step) return
    haptic()
    onChange((active + step + images.length) % images.length)
    offset.jump(0)
  }

  return (
    <div
      className="album"
      role="group"
      aria-label="사진 넘겨 보기"
      onKeyDown={(event) => {
        if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
          event.preventDefault()
          turn(event.key === 'ArrowLeft' ? -1 : 1)
        }
      }}
    >
      <motion.div
        className="album-stage"
        onPointerDown={() => { dragged.current = false }}
        onPan={(_, { offset: { x } }) => {
          if (!canTurn || busy) return
          if (Math.abs(x) > 6) dragged.current = true
          if (!reduce) offset.set(Math.max(-160, Math.min(160, x * 0.8)))
        }}
        onPanEnd={(event, { offset: { x, y }, velocity }) => {
          const step = swipeStep(x, y, velocity.x)
          if (step && event.type !== 'pointercancel') turn(step)
          else animate(offset, 0, SPRING_FAST)
        }}
      >
        {albumSlots(active, images.length).map(({ index, position }) => {
          const photo = images[index]
          const front = position === 0
          return (
            <motion.div
              className="album-sheet"
              key={index}
              aria-hidden="true"
              style={{ zIndex: front ? 2 : 1 }}
              initial={false}
              animate={{ x: `${position * 23}%`, rotate: position * 9, scale: front ? 1 : .91 }}
              transition={reduce ? { duration: 0 } : SPRING_FAST}
            >
              <motion.div className="album-frame" style={{ x: front ? offset : 0, rotate: front ? tilt : 0 }}>
                <img
                  src={photo.src}
                  width={photo.width}
                  height={photo.height}
                  alt=""
                  loading="lazy"
                  decoding="async"
                  className={photo.width > photo.height ? 'object-contain' : 'object-cover'}
                />
              </motion.div>
            </motion.div>
          )
        })}
        <button
          type="button"
          className="album-print"
          aria-label={`${images[active].alt} 크게 보기`}
          aria-busy={busy}
          onClick={(e) => {
            if (!dragged.current || !e.detail) onOpen()
          }}
        />
        {canTurn && ([-1, 1] as const).map((step) => (
          <button
            key={step}
            type="button"
            className={`album-edge ${step === -1 ? 'right-full' : 'left-full'}`}
            aria-hidden="true"
            tabIndex={-1}
            onClick={() => { if (!dragged.current) turn(step) }}
          />
        ))}
      </motion.div>
      {canTurn && (
        <div className="flex items-center justify-center gap-3">
          <button type="button" className="pressable grid size-11 place-items-center" aria-label="이전 사진" onClick={() => turn(-1)}>
            <ChevronLeft size={20} strokeWidth={1.5} aria-hidden="true" />
          </button>
          <p aria-live="polite" aria-atomic="true" className="flex items-center gap-3 text-[.9375rem] tabular-nums">
            <span className="sr-only">{images.length}장 중 {active + 1}번째 사진</span>
            <span aria-hidden="true">{String(active + 1).padStart(2, '0')}</span>
            <img src={heart} alt="" width="13" />
            <span aria-hidden="true" className="text-ink-muted">{String(images.length).padStart(2, '0')}</span>
          </p>
          <button type="button" className="pressable grid size-11 place-items-center" aria-label="다음 사진" onClick={() => turn(1)}>
            <ChevronRight size={20} strokeWidth={1.5} aria-hidden="true" />
          </button>
        </div>
      )}
    </div>
  )
}
