import { CalendarDays, Images, MapPin, UserRoundCheck, WalletCards, type LucideIcon } from 'lucide-react'
import { motion } from 'motion/react'
import { useEffect, useRef, useState, type RefObject } from 'react'
import { wedding } from '@/config/wedding'
import { SPRING, SPRING_FAST } from '@/lib/motion'

interface Tab {
  id: 'gallery' | 'calendar' | 'location' | 'account' | 'rsvp'
  label: string
  Icon: LucideIcon
}

const ALL_TABS: readonly Tab[] = [
  { id: 'gallery', label: '사진', Icon: Images },
  { id: 'calendar', label: '일정', Icon: CalendarDays },
  { id: 'location', label: '오시는 길', Icon: MapPin },
  { id: 'account', label: '계좌', Icon: WalletCards },
  { id: 'rsvp', label: '참석', Icon: UserRoundCheck },
]

const TABS = ALL_TABS.filter((tab) => wedding[tab.id].enabled)

/** Viewport line (fraction of its height) that decides which section is current */
const READ_LINE = 0.4

const isTextField = (el: Element | null) => el instanceof HTMLElement && el.matches('input, textarea, select, [contenteditable]')

function useCurrentSection(ids: readonly string[]) {
  const [current, setCurrent] = useState<string | null>(null)
  useEffect(() => {
    let frame = 0
    const measure = () => {
      frame = 0
      const line = window.innerHeight * READ_LINE
      const hit = ids.find((id) => {
        const rect = document.getElementById(id)?.getBoundingClientRect()
        return rect !== undefined && rect.top <= line && rect.bottom > line
      })
      setCurrent(hit ?? null)
    }
    const onScroll = () => {
      if (!frame) frame = window.requestAnimationFrame(measure)
    }
    measure()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll)
    return () => {
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
      if (frame) window.cancelAnimationFrame(frame)
    }
  }, [ids])
  return current
}

/** Shown once the cover has scrolled away; hidden while a text field has focus (the keyboard would push it up). */
function useBarVisible() {
  const [pastCover, setPastCover] = useState(!wedding.cover.enabled)
  const [typing, setTyping] = useState(false)
  useEffect(() => {
    const cover = document.getElementById('cover')
    if (!cover) return
    const observer = new IntersectionObserver(([entry]) => setPastCover(!entry.isIntersecting), { threshold: 0 })
    observer.observe(cover)
    return () => observer.disconnect()
  }, [])
  useEffect(() => {
    const onFocusIn = (e: FocusEvent) => setTyping(isTextField(e.target as Element))
    // Moving between two fields fires focusout then focusin, so re-check after focus settles
    const onFocusOut = () => window.requestAnimationFrame(() => setTyping(isTextField(document.activeElement)))
    document.addEventListener('focusin', onFocusIn)
    document.addEventListener('focusout', onFocusOut)
    return () => {
      document.removeEventListener('focusin', onFocusIn)
      document.removeEventListener('focusout', onFocusOut)
    }
  }, [])
  return pastCover && !typing
}

/*
 * Glass opacity (white over the blurred backdrop). Over page UI the darkest solid fill is accent-deep, which keeps ink
 * labels at >= 4.5:1 under 50% white even unblurred. Photos and map tiles can be black, which needs 68% white.
 */
const GLASS_THIN = '[--material-bg:rgb(255_255_255/0.5)]'
const GLASS_DENSE = '[--material-bg:rgb(255_255_255/0.68)]'
const MEDIA = 'img, video, canvas, iframe'
/** Extra band around the bar that still bleeds into its backdrop through the blur (px) */
const BLUR_BLEED = 16

/** True while any media element lies under the bar or within the blur's reach of it. */
function useOverMedia(bar: RefObject<HTMLElement | null>) {
  const [over, setOver] = useState(false)
  useEffect(() => {
    let frame = 0
    const measure = () => {
      frame = 0
      const el = bar.current
      if (!el) return
      const r = el.getBoundingClientRect()
      const hit = [...document.querySelectorAll(MEDIA)].some((m) => {
        if (el.contains(m)) return false
        const b = m.getBoundingClientRect()
        return b.width > 0 && b.bottom > r.top - BLUR_BLEED && b.top < r.bottom + BLUR_BLEED && b.right > r.left && b.left < r.right
      })
      setOver(hit)
    }
    const onScroll = () => {
      if (!frame) frame = window.requestAnimationFrame(measure)
    }
    measure()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll)
    return () => {
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
      if (frame) window.cancelAnimationFrame(frame)
    }
  }, [bar])
  return over
}

const TAB_IDS = TABS.map((tab) => tab.id)

/** Floating glass tab bar for jumping between the sections guests return to most. */
export default function TabBar() {
  const visible = useBarVisible()
  const current = useCurrentSection(TAB_IDS)
  const navRef = useRef<HTMLElement>(null)
  const overMedia = useOverMedia(navRef)
  if (TABS.length < 2) return null

  return (
    <motion.div
      className="pointer-events-none fixed inset-x-0 bottom-0 z-40 flex justify-center px-4 pb-[calc(12px+env(safe-area-inset-bottom))]"
      initial={false}
      animate={visible ? { y: 0, opacity: 1 } : { y: '120%', opacity: 0 }}
      transition={SPRING}
      inert={!visible}
    >
      <nav
        ref={navRef}
        aria-label="주요 내용 바로가기"
        className={`material pointer-events-auto w-full max-w-[28rem] rounded-full p-1 transition-[background-color] duration-300 ease-out [--material-filter:blur(12px)_saturate(1.8)] [--material-shadow:0_10px_32px_-12px_rgb(54_66_59/0.3)] ${overMedia ? GLASS_DENSE : GLASS_THIN}`}
      >
        <ul className="flex">
          {TABS.map(({ id, label, Icon }) => {
            const active = current === id
            return (
              <li key={id} className="flex-1">
                <a
                  href={`#${id}`}
                  aria-current={active ? 'location' : undefined}
                  className={`pressable relative flex h-14 flex-col items-center justify-center gap-0.5 rounded-full text-[0.6875rem] leading-none font-semibold [--press-scale:0.92] focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-accent ${active ? 'text-accent-deep' : 'text-ink'}`}
                >
                  {active && (
                    <motion.span
                      layoutId="tabbar-selection"
                      aria-hidden="true"
                      className="absolute inset-0 rounded-full bg-[rgb(230_242_228/0.8)]"
                      transition={SPRING_FAST}
                    />
                  )}
                  {/* accent-deep labels sit on the near-opaque capsule, never on the bare glass */}
                  <Icon size={22} strokeWidth={active ? 2.25 : 1.75} aria-hidden="true" className="relative" />
                  <span className="relative">{label}</span>
                </a>
              </li>
            )
          })}
        </ul>
      </nav>
    </motion.div>
  )
}
