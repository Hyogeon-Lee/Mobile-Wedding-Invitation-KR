import { Fragment, useState } from 'react'
import { RefreshCw } from 'lucide-react'
import Reveal from '@/components/Reveal'
import { haptic } from '@/lib/haptic'
import seal from '@/art/seal.svg'
import squirrel from '@/art/squirrel.svg'
import { useHeartIcon } from '@/lib/useHeartIcon'
import './portrait.css'
import Section from '@/components/Section'
import type { Parent, Person } from '@/config/types'
import { wedding } from '@/config/wedding'
import { DECEASED_MARK, presentParents, SIDE_LABEL, SIDES, THIN_SPACE, type Side } from './family'

function ParentName({ parent }: { parent: Parent }) {
  return (
    <>
      {parent.deceased && (
        <span className="text-[0.9em] text-ink-muted">
          {DECEASED_MARK}
          {THIN_SPACE}
        </span>
      )}
      {parent.name}
    </>
  )
}

function Portrait({ side }: { side: Side }) {
  const heart = useHeartIcon()
  const [turned, setTurned] = useState(false)
  const photo = side === 'groom' ? wedding.family.groomPhoto : wedding.family.bridePhoto
  if (!photo) return null
  const name = wedding.couple[side].name
  const animal = side === 'groom' ? '물개' : '다람쥐'

  return (
    <button
      className="portrait"
      type="button"
      aria-label={turned ? `${name} 사진 다시 보기` : `${name} 사진을 뒤집어 ${animal} 보기`}
      onClick={() => {
        haptic()
        setTurned(!turned)
      }}
    >
      <span className="portrait-card" data-reverse={turned}>
        <img className="portrait-photo" src={photo.src} loading="lazy" alt={photo.alt} />
        <span className="portrait-back">
          <img src={side === 'groom' ? seal : squirrel} alt="" />
          <img src={heart} alt="" />
        </span>
      </span>
      <span className="portrait-cue"><RefreshCw size={14} aria-hidden="true" /></span>
    </button>
  )
}

function FamilyColumn({ side, person }: { side: Side; person: Person }) {
  const parents = presentParents(person)
  return (
    <div className="min-w-0 py-2 text-center">
      <Portrait side={side} />
      {parents.length > 0 && (
        <p className="mb-2 text-[0.9375rem] leading-[1.9] text-ink-muted">
          {parents.map((parent, i) => (
            <Fragment key={i}>
              {i > 0 && (
                <span aria-hidden="true" className="mx-1">
                  ·
                </span>
              )}
              <span className="inline-block"><ParentName parent={parent} /></span>
            </Fragment>
          ))}
          <span className="inline-block">의 {person.relation}</span>
        </p>
      )}
      <p className="font-serif text-[1.4rem] leading-snug text-ink">
        <span className="mr-1 inline-block text-[.8125rem] text-accent">{SIDE_LABEL[side]}</span> {person.name}
      </p>
    </div>
  )
}

export default function Family() {
  return (
    <Section
      id="family"
      eyebrow={wedding.family.eyebrow}
      title={wedding.family.title}
      align="center"
      top="md"
      bottom="sm"
    >
      <Reveal>
        <div className="grid grid-cols-2 gap-3">
          {SIDES.map((side) => (
            <FamilyColumn key={side} side={side} person={wedding.couple[side]} />
          ))}
        </div>
      </Reveal>
    </Section>
  )
}
