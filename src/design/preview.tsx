import { useState } from 'react'
import { MapPin } from 'pixelarticons/react/MapPin.js'
import Button from '@/components/Button'
import Mascot from '@/components/Mascot'
import QuickLinks, { type QuickSection } from '@/components/QuickLinks'
import ThemeIcon from '@/components/ThemeIcon'
import WeddingDay from '@/components/WeddingDay'
import doves from '@/art/doves.svg'
import mail from '@/art/mail.svg'
import camera from '@/art/camera.svg'
import gift from '@/art/gift.svg'
import rings from '@/art/rings.svg'
import reply from '@/art/reply.svg'
import heart from '@/art/rose-heart.svg'
import sparkle from '@/art/sparkle.svg'
import '@/index.css'
import './preview.css'

const poses = [
  ['wave', '손 흔들기'],
  ['cheer', '만세'],
  ['bow', '꾸벅 인사'],
] as const

const swatches = [
  ['#FFFEFD', '아이보리'], ['#434240', '차콜'], ['#F24B6A', '로즈'], ['#FFDF50', '골드'],
]

function Characters() {
  const [pose, setPose] = useState<typeof poses[number][0]>('wave')
  return (
    <div className="characters">
      <div className="sample-pair">
        <Mascot pose={pose} animal="seal" className="w-28" />
        <img src={heart} width="30" alt="" />
        <Mascot pose={pose} animal="squirrel" className="w-25" />
      </div>
      <div className="pose-list" role="group" aria-label="포즈">
        {poses.map(([value, label]) => (
          <button type="button" key={value} aria-pressed={pose === value} onClick={() => setPose(value)}>
            {label}
          </button>
        ))}
      </div>
      <p>물개와 다람쥐를 누르면 옷이 바뀌어요.</p>
    </div>
  )
}

function Stationery() {
  return (
    <div className="samples">
      <h2>도트 소품</h2>
      <div className="art-row">
        <img src={mail} alt="편지" width="43" />
        <img src={camera} alt="사진기" width="44" />
        <img src={gift} alt="선물" width="38" />
        <img src={reply} alt="답장" width="46" />
        <img src={rings} alt="반지 우표" width="51" />
      </div>
      <h2>기본색과 포인트</h2>
      <ul className="swatches">
        {swatches.map(([color, label]) => (
          <li key={color}>
            <span style={{ backgroundColor: color }} />
            {label}
            <small>{color}</small>
          </li>
        ))}
      </ul>
    </div>
  )
}

function Interactions() {
  const [example, setExample] = useState<QuickSection>('calendar')
  const [count, setCount] = useState(0)
  const [sent, setSent] = useState(false)
  const [map, setMap] = useState('카카오맵')
  return (
    <section className="interaction-samples">
      <div>
        <h2>바로가기를 눌러 보세요</h2>
        <QuickLinks sections={['calendar', 'location', 'rsvp']} onNavigate={(event) => {
          event.preventDefault()
          setExample(event.currentTarget.hash.slice(1) as QuickSection)
        }} />
      </div>
      <div className="example" aria-live="polite">
        {example === 'calendar' && (
          <>
            <div className="sample-date">
              <span>26</span>
              <WeddingDay day={27} cheers={count} onCheer={() => setCount(count + 1)} />
              <span>28</span>
            </div>
            <p>하트를 눌러 축하해 보세요.</p>
          </>
        )}
        {example === 'location' && (
          <>
            <div className="flex gap-2">
              {['카카오맵', '네이버지도'].map((label) => (
                <Button size="sm" key={label} variant={map === label ? 'primary' : 'outline'} onClick={() => setMap(label)}>
                  <MapPin width="17" height="17" aria-hidden="true" />{label}
                </Button>
              ))}
            </div>
            <p>{map}을 선택했어요.</p>
          </>
        )}
        {example === 'rsvp' && (
          <>
            <Button variant={sent ? 'outline' : 'primary'} onClick={() => setSent(!sent)}>
              {sent ? <ThemeIcon name="check" size={20} /> : <img src={mail} alt="" width="20" />}
              {sent ? '다시 해보기' : '참석 여부 알리기'}
            </Button>
            <p>{sent ? '답장 완료! 실제로 전송되지는 않아요.' : '답장 버튼을 눌러 보세요.'}</p>
          </>
        )}
      </div>
    </section>
  )
}

export default function Design() {
  return (
    <main className="sample-sheet">
      <header>
        <img src={doves} alt="" width="200" />
        <h1 lang="en">Pixel Wedding</h1>
        <p>모바일 청첩장 디자인 모음</p>
      </header>
      <section className="art-samples">
        <Characters />
        <Stationery />
      </section>
      <Interactions />
      <footer>
        <img src={sparkle} width="13" alt="" />
        <span>물개와 다람쥐</span>
        <img src={sparkle} width="13" alt="" />
      </footer>
    </main>
  )
}
