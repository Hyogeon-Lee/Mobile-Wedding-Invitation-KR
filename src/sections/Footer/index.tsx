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
    <footer id="footer" className="relative px-6 pt-16 pb-12 text-center">
      <Reveal className="relative z-10">
        {photo && (
          <img src={photo.src} width={photo.width} height={photo.height} alt={photo.alt} loading="lazy" decoding="async" className="-mx-6 mb-8 block h-auto w-[calc(100%+3rem)] max-w-none" />
        )}
        {message && <p className="font-serif text-[1.0625rem] leading-[2] whitespace-pre-line text-ink">{message}</p>}
        <p className="mt-5 font-serif font-normal! text-[0.9375rem] text-ink-muted">{credit}</p>

        <div className="mt-8 flex flex-wrap items-center justify-center gap-2">
          <button
            type="button"
            role="switch"
            aria-checked={textLg}
            onClick={toggleTextLg}
            className="pressable inline-flex h-11 items-center gap-2 rounded-full bg-[rgb(55_118_86/0.08)] pr-1.5 pl-4 text-[0.875rem] font-medium text-ink select-none [--press-scale:0.98] hover:bg-[rgb(55_118_86/0.12)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent contrast-more:shadow-[inset_0_0_0_1px_var(--color-line)]"
          >
            <ALargeSmall size={16} aria-hidden="true" />
            글자 크게 보기
            <span
              aria-hidden="true"
              className={`relative ml-1 h-[31px] w-[51px] shrink-0 rounded-full transition-colors duration-200 ease-out contrast-more:shadow-[inset_0_0_0_1px_var(--color-line)] ${textLg ? 'bg-accent' : 'bg-[rgb(54_66_59/0.2)]'}`}
            >
              <span
                className={`absolute top-0.5 left-0.5 size-[27px] rounded-full bg-white shadow-[0_3px_8px_rgb(54_66_59/0.15),0_1px_1px_rgb(54_66_59/0.16)] transition-transform duration-200 ease-out motion-reduce:transition-none ${textLg ? 'translate-x-5' : ''}`}
              />
            </span>
          </button>
          <Button size="sm" variant="ghost" onClick={scrollToTop}>
            <ArrowUp size={14} aria-hidden="true" />
            맨 위로
          </Button>
        </div>
      </Reveal>
    </footer>
  )
}
