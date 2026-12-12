import { useRef } from 'react'
import { useReducedMotion } from 'motion/react'
import { ChevronDown } from 'lucide-react'
import { useLenis } from 'lenis/react'
import { wedding } from '@/config/wedding'
import { SCROLL_OPTIONS } from '@/lib/motion'
import { coverDateLine, coverVenueLine } from './format'
import Opening from './Opening'
import Controls from './Controls'
import './cover.css'

export default function Cover({ showPhotos }: { showPhotos: boolean }) {
  const reduce = useReducedMotion()
  const lenis = useLenis()
  const { couple, event, cover } = wedding
  const sectionRef = useRef<HTMLElement>(null)

  const scrollToNext = () => {
    const behavior: ScrollBehavior = reduce ? 'auto' : 'smooth'
    let next = sectionRef.current?.nextElementSibling
    while (next && next.getAttribute('aria-hidden') === 'true') next = next.nextElementSibling
    if (next instanceof HTMLElement && lenis) lenis.scrollTo(next, { ...SCROLL_OPTIONS, immediate: !!reduce })
    else if (next instanceof HTMLElement) next.scrollIntoView({ behavior, block: 'start' })
    else window.scrollBy({ top: window.innerHeight, behavior })
  }

  return (
    <section id="cover" ref={sectionRef} aria-label="표지" className="cover">
      <Controls showPhotos={showPhotos} />
      <div className="cover-title">
        {cover.eyebrow && <p className="text-xs tracking-[.24em]">{cover.eyebrow}</p>}
        {cover.title && <p lang="en" className="whitespace-pre-line">{cover.title}</p>}
      </div>
      <Opening />
      <div className="cover-info">
        <h1 className="font-serif">
          {couple.groom.name}
          <span aria-hidden="true">&amp;</span>
          <span className="sr-only"> 그리고 </span>
          {couple.bride.name}
        </h1>
        <p>{coverDateLine(event)}</p>
        <p>{coverVenueLine(event)}</p>
      </div>
      <button type="button" onClick={scrollToNext} aria-label="초대장 보기, 다음 내용으로 이동" className="cover-cue">
        <ChevronDown size={24} strokeWidth={1.3} aria-hidden="true" />
      </button>
    </section>
  )
}
