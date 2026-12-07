import { Fragment } from 'react'
import Reveal from '@/components/Reveal'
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

function FamilyTile({ side, person }: { side: Side; person: Person }) {
  const parents = presentParents(person)
  return (
    <div className="tile min-w-0 px-5 pt-5 pb-6">
      <p className="text-subhead font-semibold text-accent">{SIDE_LABEL[side]}</p>
      <p className="mt-1 font-serif text-title-2 text-ink">{person.name}</p>
      {parents.length > 0 && (
        <p className="mt-4 text-subhead text-ink-muted">
          {parents.map((parent, i) => (
            <Fragment key={i}>
              {i > 0 && (
                <span aria-hidden="true" className="mx-1">
                  ·
                </span>
              )}
              <span className="inline-block">
                <ParentName parent={parent} />
              </span>
            </Fragment>
          ))}
          <span className="block">의 {person.relation}</span>
        </p>
      )}
    </div>
  )
}

export default function Family() {
  return (
    <Section id="family" tone="grouped" eyebrow={wedding.family.eyebrow} title={wedding.family.title}>
      <Reveal>
        <div className="grid grid-cols-2 gap-3">
          {SIDES.map((side) => (
            <FamilyTile key={side} side={side} person={wedding.couple[side]} />
          ))}
        </div>
      </Reveal>
    </Section>
  )
}
