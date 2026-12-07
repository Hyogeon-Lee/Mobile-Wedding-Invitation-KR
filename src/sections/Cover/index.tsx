import { useCallback, useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import { ChevronDown } from 'lucide-react'
import { useLenis } from 'lenis/react'
import { wedding } from '@/config/wedding'
import { EASE_OUT, SCROLL_OPTIONS } from '@/lib/motion'
import { coverDateLine, coverVenueLine } from './format'
import Opening from './Opening'

export default function Cover() {
  const reduce = useReducedMotion()
  const lenis = useLenis()
  const [opening, setOpening] = useState(() =>
    !window.matchMedia('(prefers-reduced-motion: reduce)').matches &&
    (!window.location.hash || window.location.hash === '#cover'),
  )
  const [ready, setReady] = useState(!opening)
  const finishOpening = useCallback(() => setOpening(false), [])
  useEffect(() => {
    const preference = window.matchMedia('(prefers-reduced-motion: reduce)')
    preference.addEventListener('change', finishOpening)
    return () => preference.removeEventListener('change', finishOpening)
  }, [finishOpening])
  const { couple, event, cover } = wedding
  const sectionRef = useRef<HTMLElement>(null)

  const photoImg = (
    <img
      src={cover.image.src}
      width={cover.image.width}
      height={cover.image.height}
      alt={cover.image.alt}
      loading="eager"
      fetchPriority="high"
      className="block aspect-4/5 w-full object-cover object-[50%_35%]"
    />
  )

  const scrollToNext = () => {
    const behavior: ScrollBehavior = reduce ? 'auto' : 'smooth'
    // Skip decorative (aria-hidden) siblings so the cue lands on the next section
    let next = sectionRef.current?.nextElementSibling
    while (next && next.getAttribute('aria-hidden') === 'true') next = next.nextElementSibling
    if (next instanceof HTMLElement && lenis) lenis.scrollTo(next, { ...SCROLL_OPTIONS, immediate: !!reduce })
    else if (next instanceof HTMLElement) next.scrollIntoView({ behavior, block: 'start' })
    else window.scrollBy({ top: window.innerHeight, behavior })
  }

  return (
    <section
      id="cover"
      ref={sectionRef}
      aria-label="표지"
      className="relative isolate flex min-h-svh flex-col items-center overflow-hidden px-6 pt-[calc(48px+env(safe-area-inset-top))] pb-[calc(20px+env(safe-area-inset-bottom))]"
    >
      <AnimatePresence onExitComplete={() => setReady(true)}>
        {opening && <Opening key="opening" onComplete={finishOpening} />}
      </AnimatePresence>
      <div
        inert={!ready}
        className="relative z-10 flex w-full flex-1 flex-col items-center justify-center text-center"
      >
        {cover.eyebrow && (
          <p lang="en" className="text-subhead font-semibold tracking-[0.02em] text-accent">
            {cover.eyebrow}
          </p>
        )}
        <h1 className="mt-2 font-serif text-large-title text-ink">
          {couple.groom.name}
          <span aria-hidden="true" className="mx-3 font-display text-[1.75rem] italic text-accent">&amp;</span>
          <span className="sr-only"> 그리고 </span>
          {couple.bride.name}
        </h1>
        <p className="mt-2 text-headline text-ink tabular-nums">{coverDateLine(event)}</p>
        <p className="mt-0.5 font-serif text-callout text-ink-muted">{coverVenueLine(event)}</p>

        <div className="relative mt-8 w-full overflow-hidden rounded-[1.75rem] bg-bg-grouped">
          {photoImg}
          {cover.title && (
            <p lang="en" className="absolute inset-x-5 top-5 text-left font-display text-[clamp(2rem,10vw,3.25rem)] leading-[0.95] font-medium tracking-[-0.035em] whitespace-pre-line text-white [text-shadow:0_1px_12px_rgb(0_0_0/0.25)]">
              {cover.title}
            </p>
          )}
        </div>
      </div>

      <motion.button
        type="button"
        disabled={!ready}
        onClick={scrollToNext}
        aria-label="초대장 보기, 다음 내용으로 이동"
        className="pressable z-10 mt-4 inline-flex min-h-11 items-center gap-1 rounded-full px-4 text-subhead font-semibold text-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent-fill"
        initial={reduce ? false : { opacity: 0 }}
        animate={{ opacity: ready ? 1 : 0 }}
        transition={{ duration: reduce ? 0 : 0.6, ease: EASE_OUT }}
      >
        초대장 보기
        <ChevronDown size={17} strokeWidth={2.25} aria-hidden="true" />
      </motion.button>
    </section>
  )
}
