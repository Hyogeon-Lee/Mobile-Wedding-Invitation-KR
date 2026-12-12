import type { ReactElement } from 'react'

export type LineArtName = 'rings' | 'envelope' | 'card' | 'plane'

const BG = 'var(--color-bg)'

/** Tiny filled heart centred on (x, y); s is its half-width */
const heart = (x: number, y: number, s: number) =>
  `M${x} ${y + 0.9 * s}C${x - 1.6 * s} ${y - 0.2 * s} ${x - 0.8 * s} ${y - 1.1 * s} ${x} ${y - 0.4 * s}C${x + 0.8 * s} ${y - 1.1 * s} ${x + 1.6 * s} ${y - 0.2 * s} ${x} ${y + 0.9 * s}Z`

const Heart = ({ x, y, s }: { x: number; y: number; s: number }) => <path d={heart(x, y, s)} fill="var(--color-orange)" stroke="none" />

function Rings() {
  return (
    <svg viewBox="0 0 72 40" width="72" height="40" aria-hidden="true" focusable="false">
      <g fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="27" cy="23" r="11" />
        <circle cx="45" cy="23" r="11" />
        <path d="M60 5v6M57 8h6M12 6l2 2M12 8l2-2" />
      </g>
      <Heart x={36} y={6} s={3} />
    </svg>
  )
}

function Envelope() {
  return (
    <svg viewBox="0 0 72 48" width="72" height="48" aria-hidden="true" focusable="false">
      <g fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
        <rect x="12" y="14" width="48" height="30" rx="3" />
        <path d="M12 17l24 17 24-17" />
        <path d="M12 42l17-14M60 42L43 28" />
      </g>
      <Heart x={36} y={32} s={3.5} />
    </svg>
  )
}

/** Reply card with a ticked box */
function Card() {
  return (
    <svg viewBox="0 0 72 48" width="72" height="48" aria-hidden="true" focusable="false">
      <g fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
        <rect x="10" y="9" width="52" height="32" rx="3" />
        <circle cx="22" cy="25" r="6" />
        <path d="M19.2 25.2l2.2 2.2 4-4.5" />
        <path d="M34 21.5h18M34 28.5h12" />
      </g>
      <Heart x={56} y={14} s={2.3} />
    </svg>
  )
}

function Plane() {
  return (
    <svg viewBox="0 0 96 48" width="96" height="48" aria-hidden="true" focusable="false">
      <g fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
        <path d="M84 10L22 30l20 7 5 9 9-13z" fill={BG} />
        <path d="M42 37l42-27" />
        <path d="M6 40c6-4 10-2 16-6" strokeDasharray="2 3.5" />
      </g>
      <Heart x={4} y={34} s={2.5} />
    </svg>
  )
}

const ART: Record<LineArtName, () => ReactElement> = {
  rings: Rings,
  envelope: Envelope,
  card: Card,
  plane: Plane,
}

/** Static ornament drawn in the current text colour; decorative, so hidden from assistive tech */
export default function LineArt({ name }: { name: LineArtName }) {
  const Art = ART[name]
  return <Art />
}
