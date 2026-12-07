import { useLenis } from 'lenis/react'
import { ALargeSmall, ArrowUp } from 'lucide-react'
import { useReducedMotion } from 'motion/react'
import { useEffect, useState } from 'react'
import Button from '@/components/Button'
import Reveal from '@/components/Reveal'
import { wedding } from '@/config/wedding'
import { SCROLL_OPTIONS } from '@/lib/motion'
import { applyTextLg, readTextLg, scrollTopBehavior, writeTextLg } from './textSize'

/** Not wrapped in <Section>: the footer has no heading and a tighter rhythm */
export default function Footer() {
  const { credit, message, photo } = wedding.footer
  const reduce = useReducedMotion() === true
  const lenis = useLenis()
  const [textLg, setTextLg] = useState(() => readTextLg())

  // Keeps the class on <html> in sync with state, including the value restored from storage
  useEffect(() => {
    applyTextLg(document.documentElement, textLg)
  }, [textLg])

  const toggleTextLg = () => {
    const next = !textLg
    writeTextLg(next)
    setTextLg(next)
  }

  const scrollToTop = () => {
    const behavior = scrollTopBehavior(reduce)
    // Lenis owns the scroll when mounted, and a native smooth scroll would fight its raf loop
    if (lenis && behavior === 'smooth') {
      lenis.scrollTo(0, SCROLL_OPTIONS)
      return
    }
    window.scrollTo({ top: 0, behavior })
  }

  return (
    // The negative margin lets the grey ground run under the frame's tab-bar padding
    <footer
      id="footer"
      className="tone-grouped relative -mb-(--tabbar-space) px-6 pt-16 pb-[calc(48px+var(--tabbar-space))] text-center"
    >
      <Reveal className="relative z-10">
        {photo && (
          <img
            src={photo.src}
            width={photo.width}
            height={photo.height}
            alt={photo.alt}
            loading="lazy"
            decoding="async"
            className="mb-8 block h-auto w-full rounded-[1.75rem]"
          />
        )}
        {message && <p className="font-serif text-[1.125rem] leading-[1.9] whitespace-pre-line text-ink">{message}</p>}
        <p className="mt-2 font-serif text-subhead text-ink-muted">{credit}</p>

        <div className="tile mt-10 flex min-h-14 items-center justify-between gap-3 py-2 pr-4 pl-5 text-left">
          <span id="text-size-label" className="flex items-center gap-2.5 text-body text-ink">
            <span aria-hidden="true" className="flex size-8 items-center justify-center rounded-[9px] bg-tile-gray text-white">
              <ALargeSmall size={18} strokeWidth={2} />
            </span>
            글자 크게 보기
          </span>
          <button
            type="button"
            role="switch"
            aria-checked={textLg}
            aria-labelledby="text-size-label"
            onClick={toggleTextLg}
            className="relative h-[31px] w-[51px] shrink-0 rounded-full bg-fill-strong p-0.5 transition-colors duration-200 aria-checked:bg-tile-green focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent-fill contrast-more:shadow-[inset_0_0_0_1px_var(--color-line)]"
          >
            <span
              aria-hidden="true"
              className={`block size-[27px] rounded-full bg-white shadow-[0_3px_8px_rgb(0_0_0/0.15),0_3px_1px_rgb(0_0_0/0.06)] transition-transform duration-200 ease-out motion-reduce:transition-none ${textLg ? 'translate-x-5' : ''}`}
            />
          </button>
        </div>
        <Button size="sm" variant="plain" onClick={scrollToTop} className="mt-4">
          <ArrowUp size={16} strokeWidth={2.25} aria-hidden="true" />
          맨 위로
        </Button>
      </Reveal>
    </footer>
  )
}
