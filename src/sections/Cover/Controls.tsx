import { useRef, useState } from 'react'
import InvitationDialog from '@/components/InvitationDialog'
import { Menu, Music2, AudioLines } from 'lucide-react'
import { wedding } from '@/config/wedding'
import { useDaysUntil } from '@/lib/useDaysUntil'
import { formatDday } from '@/lib/date'
import { useToast } from '@/components/toast-context'
import mail from '@/art/mail.svg'
import camera from '@/art/camera.svg'
import music from '@/art/music-box.mp3'

const sections = ['greeting', 'family', 'gallery', 'calendar', 'location', 'account', 'rsvp', 'guestbook', 'share'] as const
const links = sections.filter((id) => wedding[id].enabled && (id !== 'gallery' || wedding.gallery.images.length > 0))

function Soundtrack() {
  const audio = useRef<HTMLAudioElement>(null)
  const [playing, setPlaying] = useState(false)
  const toast = useToast()
  const Icon = playing ? AudioLines : Music2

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
        <Icon size={22} strokeWidth={1.6} aria-hidden="true" />
      </button>
    </>
  )
}

export default function Controls({ showPhotos }: { showPhotos: boolean }) {
  const menu = useRef<HTMLDialogElement>(null)
  const days = useDaysUntil(wedding.event.startsAt)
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
        {links.length > 0 && (
          <button type="button" aria-label="메뉴 열기" aria-haspopup="dialog" className="pressable grid size-11 place-items-center" onClick={() => menu.current?.showModal()}>
            <Menu size={25} strokeWidth={1.5} aria-hidden="true" />
          </button>
        )}
      </div>
      <InvitationDialog ref={menu} label="청첩장 메뉴" className="w-[min(335px,90vw)]">
        <nav className="flex flex-col items-center p-6">
          <img className="mt-2 mb-3" width="30" src={mail} alt="" />
          {showPhotos && (
            <a href="#photos" className="flex min-h-12 items-center gap-2 font-serif text-accent" onClick={() => menu.current?.close()}>
              <img src={camera} width="20" alt="" />사진 보내기
            </a>
          )}
          {links.map((id) => (
            <a key={id} href={`#${id}`} className="flex min-h-12 w-full items-center justify-center font-serif hover:text-accent" onClick={() => menu.current?.close()}>
              {id === 'calendar' ? '예식 일시' : wedding[id].title}
            </a>
          ))}
        </nav>
      </InvitationDialog>
    </header>
  )
}
