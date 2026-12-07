import { Fragment } from 'react'
import Reveal from '@/components/Reveal'
import Section from '@/components/Section'
import { wedding } from '@/config/wedding'
import { REVEAL_STEP } from '@/lib/motion'
import { splitParagraphs } from './paragraphs'

export default function Greeting() {
  const { greeting, couple } = wedding
  const paragraphs = splitParagraphs(greeting.body.join('\n'))
  const quote = greeting.quote
  const photo = greeting.photo

  const body = (
    <>
      {paragraphs.map((lines, pi) => (
        <p key={pi} className={pi > 0 ? 'mt-6' : undefined}>
          {lines.map((line, li) => (
            <Fragment key={li}>
              {li > 0 && <br />}
              {line}
            </Fragment>
          ))}
        </p>
      ))}
    </>
  )

  const names = (
    <p className="font-serif text-[1.0625rem] text-ink">
      <span className="mr-1.5 text-subhead font-normal text-ink-muted">신랑</span>
      {couple.groom.name}
      <span aria-hidden="true" className="mx-3 font-normal text-ink-muted">
        ·
      </span>
      <span className="mr-1.5 text-subhead font-normal text-ink-muted">신부</span>
      {couple.bride.name}
    </p>
  )

  return (
    <Section id="greeting" eyebrow={greeting.eyebrow} title={greeting.title} align="center" top="lg" bottom="md">
      <Reveal className="text-center font-serif text-[1.125rem] leading-[2] text-ink">{body}</Reveal>

      {quote && (
        <Reveal delay={REVEAL_STEP} className="mt-10">
          <blockquote className="tile px-6 py-7 text-center">
            <p className="font-serif text-body leading-loose text-ink">{quote.text}</p>
            {quote.source && <footer className="mt-2 font-serif text-subhead text-ink-muted">{quote.source}</footer>}
          </blockquote>
        </Reveal>
      )}

      {photo && (
        <Reveal delay={REVEAL_STEP} className="mt-10 overflow-hidden rounded-[1.75rem] bg-bg-grouped">
          <img
            src={photo.src}
            width={photo.width}
            height={photo.height}
            alt={photo.alt}
            loading="lazy"
            decoding="async"
            className="block h-auto w-full"
          />
        </Reveal>
      )}

      <Reveal delay={REVEAL_STEP * 2} className="mt-10 text-center">
        {names}
      </Reveal>
    </Section>
  )
}
