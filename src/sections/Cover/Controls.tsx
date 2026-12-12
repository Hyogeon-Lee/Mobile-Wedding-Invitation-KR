import { useContext, useRef, useState } from 'react'
import InvitationDialog from '@/components/InvitationDialog'
import QuickLinks from '@/components/QuickLinks'
import ThemeIcon from '@/components/ThemeIcon'
import { wedding } from '@/config/wedding'
import { quickSections } from '@/lib/quickSections'
import { ThemeContext } from '@/lib/theme'
import { useDaysUntil } from '@/lib/useDaysUntil'
import { formatDday } from '@/lib/date'
import { useToast } from '@/components/toast-context'
import mail from '@/art/mail.svg'
import doves from '@/art/doves.svg?no-inline'
import camera from '@/art/camera.svg?no-inline'
import music from '@/art/music-box.mp3'

const sections = ['greeting', 'family', 'gallery', 'calendar', 'location', 'account', 'rsvp', 'guestbook', 'share'] as const
const links = sections.filter((id) => wedding[id].enabled && (id !== 'gallery' || wedding.gallery.images.length > 0))
const otherLinks = links.filter((id) => !quickSections.some((quick) => quick === id))

function Soundtrack() {
  const audio = useRef<HTMLAudioElement>(null)
  const [playing, setPlaying] = useState(false)
  const toast = useToast()

  function toggle() {
    const player = audio.current
    if (!player) return
    if (!player.paused) player.pause()
    else player.play().catch((error) => {
      if (error.name !== 'AbortError') toast.show('음악을 재생하지 못했어요. 다시 눌러 주세요.')
    })
  }

  return (
    <>
      <audio ref={audio} loop preload="none" src={music} onPlaying={() => setPlaying(true)} onPause={() => setPlaying(false)} />
      <button type="button" aria-label="배경 음악" aria-pressed={playing} className="pressable grid size-11 place-items-center" onClick={toggle}>
        <ThemeIcon name={playing ? 'volume' : 'music'} size={22} strokeWidth={1.6} />
      </button>
    </>
  )
}

export default function Controls({ showPhotos }: { showPhotos: boolean }) {
  const groom = useContext(ThemeContext) === 'groom'
  const menu = useRef<HTMLDialogElement>(null)
  const days = useDaysUntil(wedding.event.startsAt)
  const closeMenu = () => menu.current?.close()
  const menuLinks = (groom ? otherLinks : links).map((id) => (
    <a key={id} href={`#${id}`} className={groom ? undefined : 'flex min-h-12 w-full items-center justify-center font-serif hover:text-accent'} onClick={closeMenu}>
      {id === 'calendar' ? '예식 일시' : wedding[id].title}
    </a>
  ))
  return (
    <header className="cover-controls">
      {showPhotos ? (
        <a href="#photos" className="cover-upload pressable flex min-h-11 items-center text-sm text-accent-deep">
          <span className="flex items-center gap-1.5 rounded-full bg-accent-tint px-3 py-1.5 whitespace-nowrap max-[380px]:px-2">
            <img width="20" src={camera} alt="" />사진 보내기
          </span>
        </a>
      ) : (
        <a href={wedding.calendar.enabled ? '#calendar' : undefined} className="cover-countdown flex min-h-11 items-center gap-2.5">
          <img src={mail} width="28" height="20" alt="" />
          <span className="font-display text-[1.375rem] leading-none lining-nums">{formatDday(days, wedding.event.datePlaceholder)}</span>
        </a>
      )}
      <div className="flex items-center gap-1">
        <Soundtrack />
        {(links.length > 0 || showPhotos) && (
          <button type="button" aria-label="메뉴 열기" aria-haspopup="dialog" className="pressable grid size-11 place-items-center" onClick={() => menu.current?.showModal()}>
            <ThemeIcon name="menu" size={25} strokeWidth={1.5} />
          </button>
        )}
      </div>
      <InvitationDialog ref={menu} label="청첩장 메뉴" className="w-[min(335px,90vw)]">
        <nav className={groom ? 'flex flex-col items-center gap-3 px-4 pt-7 pb-5' : 'flex flex-col items-center p-6'}>
          {groom ? (
            <>
              <img className="mb-2" width="150" height="33" src={doves} alt="" />
              <QuickLinks sections={quickSections} onNavigate={closeMenu} />
            </>
          ) : (
            <img className="mt-2 mb-3" width="30" src={mail} alt="" />
          )}
          {showPhotos && (
            <a href="#photos" className="flex min-h-12 items-center gap-2 font-serif text-accent" onClick={closeMenu}>
              <img src={camera} width="20" alt="" />사진 보내기
            </a>
          )}
          {groom ? <div className="groom-menu-links">{menuLinks}</div> : menuLinks}
        </nav>
      </InvitationDialog>
    </header>
  )
}
