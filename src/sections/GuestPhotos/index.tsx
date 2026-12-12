import { useEffect } from 'react'
import Button from '@/components/Button'
import Section from '@/components/Section'
import camera from '@/art/camera.svg?no-inline'
import { useHeartIcon } from '@/lib/useHeartIcon'
import { formatTimeKo, toKstParts } from '@/lib/date'
import { demo } from './api'
import UploadForm from './UploadForm'
import type { usePhotoWindow } from './usePhotoWindow'

type Status = NonNullable<ReturnType<typeof usePhotoWindow>>

function timeLabel(ms: number) {
  const { month, day } = toKstParts(ms)
  return `${month}월 ${day}일 ${formatTimeKo(ms)}`
}

export default function GuestPhotos({ phase, schedule, retry }: Status) {
  const heart = useHeartIcon()
  useEffect(() => {
    // A QR link may have been followed before React mounted the section.
    if (window.location.hash === '#photos') document.getElementById('photos')?.scrollIntoView({ behavior: 'instant' })
  }, [])

  return (
    <Section id="photos" eyebrow="Guest Photos" title="여러분이 담은 순간" top="sm">
      <div className="mx-auto flex items-start justify-center gap-3">
        <img src={heart} width="13" alt="" className="mt-4 -rotate-12" />
        <img src={camera} width="56" height="46" alt="" className="-rotate-6" />
        <img src={heart} width="16" alt="" className="rotate-12" />
      </div>
      <div className="mt-5 space-y-5 text-center leading-loose">
        {phase === 'loading' && <p role="status">사진을 보낼 수 있는지 확인하고 있어요.</p>}
        {phase === 'error' && (
          <>
            <p role="alert">지금은 사진 접수 시간을 확인할 수 없어요.</p>
            <Button onClick={retry}>다시 확인하기</Button>
          </>
        )}
        {phase === 'before' && schedule && <p>{timeLabel(schedule.opensAt)}부터<br />여기에서 예식 사진을 보내실 수 있어요.</p>}
        {phase === 'closed' && <p>사진 접수를 마쳤어요.<br />따뜻한 순간을 나눠 주셔서 고맙습니다.</p>}
        {phase === 'open' && schedule && (
          <>
            <p>저희가 미처 보지 못한 순간도<br />함께 간직할 수 있도록 사진을 보내 주세요.</p>
            <div className="text-left leading-normal">
              <UploadForm requiresCode={schedule.requiresCode} />
            </div>
            <div className="space-y-2 text-sm leading-relaxed text-ink-muted">
              {!demo && <p className="text-accent">{timeLabel(schedule.closesAt)}까지 · 한국 시간</p>}
              <p>한 번에 5장 · 한 장당 25MB 이하<br />위치 정보를 빼고 JPG로 줄여서 보내요.</p>
              {!demo && <p>두 사람의 비공개 Google Drive에만 저장돼요.<br />삭제를 원하시면 저희에게 알려 주세요.</p>}
            </div>
          </>
        )}
      </div>
    </Section>
  )
}
