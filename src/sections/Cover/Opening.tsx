import { useEffect, useState } from 'react'
import { useReducedMotion } from 'motion/react'
import Mascot from '@/components/Mascot'
import { wedding } from '@/config/wedding'
import { haptic } from '@/lib/haptic'
import heart from '@/art/heart.svg'
import wax from '@/art/wax.webp'
import Postmark from './Postmark'
import './letter.css'

const prints = [wedding.cover.image, ...wedding.cover.prints]

function TapHint() {
  return (
    <svg className="tap-hint" viewBox="0 0 100 54" fill="none" aria-hidden="true">
      <path d="M54 33Q32 54 4 32m0 0 6 12M4 32l15-1" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
      <text x="42" y="34" fill="currentColor" fontFamily="var(--font-script)" fontSize="29" transform="rotate(-10 42 20)">Tap!</text>
    </svg>
  )
}

export default function Opening() {
  const reduce = useReducedMotion()
  const [open, setOpen] = useState(() => Boolean(window.location.hash && window.location.hash !== '#cover'))
  const [loaded, setLoaded] = useState(false)
  const [turn, setTurn] = useState(0)
  const image = prints[turn % prints.length]
  const show = open || reduce
  const changing = turn > 0

  useEffect(() => {
    if (open || reduce) return
    // Give the first photo a head start, but never wait indefinitely on a slow network.
    const timer = window.setTimeout(() => setOpen(true), loaded ? 320 : 1800)
    return () => window.clearTimeout(timer)
  }, [loaded, open, reduce])

  useEffect(() => {
    if (!show || prints.length < 2) return
    const next = new Image()
    next.fetchPriority = 'low'
    next.src = prints[(turn + 1) % prints.length].src
  }, [show, turn])

  function turnPage() {
    haptic()
    if (!show) setOpen(true)
    else setTurn((n) => n + 1)
  }

  return (
    <div className={`letter-scene ${show ? 'is-open' : ''}`}>
      <div className="letter">
        <div className="paper lining" />
        <div className="flap"><div className="paper" /></div>
        <div className="photo-slot" aria-live="polite">
          <div className="print">
            <div className="print-face" key={turn} data-flip={changing}>
              <img
                src={image.src}
                width={image.width}
                height={image.height}
                alt={image.alt}
                style={{ objectPosition: image === wedding.cover.image ? '50% 62%' : '50% top' }}
                fetchPriority="high"
                onLoad={() => setLoaded(true)}
                onError={() => setLoaded(true)}
              />
            </div>
          </div>
        </div>
        <div className="wings"><div className="paper" /></div>
        <div className="pocket"><div className="paper" /></div>
        <img className="wax" src={wax} alt="" />
        {!changing && prints.length > 1 && <TapHint />}
      </div>
      <Postmark />
      {(!show || prints.length > 1) && (
        <button
          type="button"
          aria-label={show ? '봉투에서 다음 사진 꺼내기' : '편지 열기'}
          className="absolute inset-0"
          onClick={turnPage}
        />
      )}
      <div aria-hidden="true" className="sparkles">
        <i /><i /><i /><i /><i />
      </div>
      {changing && !reduce && (
        <div className="letter-hearts" key={turn} aria-hidden="true">
          {Array.from({ length: 10 }, (_, i) => (
            <span key={i} style={{ rotate: `${36 * i}deg` }}>
              <img src={heart} alt="" />
            </span>
          ))}
        </div>
      )}
      <div className="friends" inert={!show}>
        <img src={heart} className="love-left" alt="" />
        <img src={heart} className="love-right" alt="" />
        <Mascot animal="seal" className="friend-left" />
        <Mascot animal="squirrel" className="friend-right" />
      </div>
    </div>
  )
}
