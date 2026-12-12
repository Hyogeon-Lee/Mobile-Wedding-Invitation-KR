import { useEffect, useRef, useState, type ChangeEvent, type FormEvent } from 'react'
import { Check, ImagePlus, Loader2, Send, X } from 'lucide-react'
import Button from '@/components/Button'
import { FIELD } from '@/components/field'
import PreviewNotice from '@/components/PreviewNotice'
import { useHeartIcon } from '@/lib/useHeartIcon'
import { demo, sendPhoto } from './api'
import { accept, inputError, MAX_BATCH, preparePhoto } from './prepare'

interface Shot {
  id: number
  jpeg: Blob
  thumb: string
  sent: boolean
}

export default function UploadForm({ requiresCode }: { requiresCode: boolean }) {
  const heart = useHeartIcon()
  const picker = useRef<HTMLInputElement>(null)
  const nextId = useRef(1)
  const active = useRef(true)
  const [photos, setPhotos] = useState<Shot[]>([])
  const [code, setCode] = useState('')
  const [agreed, setAgreed] = useState(false)
  const [preparing, setPreparing] = useState(false)
  const [sending, setSending] = useState<number | null>(null)
  const [error, setError] = useState('')
  const busy = preparing || sending !== null
  const sent = photos.filter((p) => p.sent).length
  const done = photos.length > 0 && sent === photos.length && !busy

  useEffect(() => {
    active.current = true
    return () => { active.current = false }
  }, [])

  async function pick(event: ChangeEvent<HTMLInputElement>) {
    const files = Array.from(event.target.files ?? [])
    event.target.value = ''
    if (!files.length || busy) return
    setPreparing(true)
    setAgreed(false)
    const remaining = MAX_BATCH - photos.length
    const warnings = new Set<string>()
    if (files.length > remaining) warnings.add('한 번에 5장까지 선택할 수 있어요.')
    // Process one full-size photo at a time to keep mobile memory usage bounded.
    for (const file of files.slice(0, remaining)) {
      const reason = inputError(file)
      if (reason) {
        warnings.add(reason)
        continue
      }
      const result = await preparePhoto(file)
      if (!active.current) return
      if (!result) {
        warnings.add('읽을 수 없는 사진은 제외했어요. JPG로 저장한 뒤 다시 선택해 주세요.')
        continue
      }
      const shot = { ...result, id: nextId.current++, sent: false }
      setPhotos((prev) => [...prev, shot])
    }
    setError([...warnings].join(' '))
    setPreparing(false)
  }

  async function submit(event: FormEvent) {
    event.preventDefault()
    if (busy || !agreed || !photos.length || done) return
    setError('')
    for (const photo of photos) {
      if (photo.sent) continue
      setSending(photo.id)
      const problem = await sendPhoto(photo.jpeg, code.trim())
      if (!active.current) return
      if (problem) {
        setError(problem)
        break
      }
      setPhotos((prev) => prev.map((p) => p.id === photo.id ? { ...p, sent: true } : p))
    }
    setSending(null)
  }

  function reset() {
    setPhotos([])
    setError('')
    setAgreed(false)
    picker.current?.click()
  }

  return (
    <form onSubmit={submit} className="mx-auto max-w-sm space-y-4">
      {demo && <PreviewNotice>미리보기 · 사진은 이 기기 밖으로 전송되지 않아요.</PreviewNotice>}
      {photos.length > 0 && (
        <ul className="grid grid-cols-3 gap-2" aria-label="선택한 사진">
          {photos.map((photo, index) => (
            <li className="relative aspect-square overflow-hidden rounded-lg bg-surface" key={photo.id}>
              <img src={photo.thumb} alt={`선택한 사진 ${index + 1}`} className="size-full object-cover" />
              {photo.sent || sending === photo.id ? (
                <div className="absolute inset-0 grid place-items-center bg-black/35 text-white">
                  {photo.sent ? <Check size={26} aria-label={demo ? '미리보기 완료' : '전송 완료'} /> :
                    <Loader2 size={24} className="motion-safe:animate-spin" aria-label="처리 중" />}
                </div>
              ) : (
                <button
                  type="button"
                  className="absolute top-0 right-0 grid size-11 place-items-center"
                  aria-label={`${index + 1}번째 사진 빼기`}
                  disabled={busy}
                  onClick={() => {
                    setPhotos(photos.filter((p) => p.id !== photo.id))
                    setError('')
                  }}
                >
                  <X className="size-6 rounded-full bg-black/50 p-1 text-white" aria-hidden="true" />
                </button>
              )}
            </li>
          ))}
        </ul>
      )}
      <div role="status" className="text-center text-[.9375rem] empty:hidden">
        {preparing && '사진을 준비하고 있어요.'}
        {sending !== null && `${sent + 1} / ${photos.length}장 · ${demo ? '미리보는 중' : '보내는 중'}`}
        {done && (
          <>
            <img src={heart} width="22" className="mx-auto mb-2" alt="" />
            {demo ? '전송 없이 미리보기를 마쳤어요.' : `사진 ${sent}장을 받았어요. 고맙습니다!`}
          </>
        )}
      </div>
      {error && <p role="alert" className="text-center text-sm leading-relaxed text-accent-deep">{error}</p>}
      <input type="file" accept={accept} multiple ref={picker} hidden onChange={pick} disabled={busy} />
      {done ? (
        <Button className="w-full" onClick={reset}>다른 사진 고르기</Button>
      ) : (
        <>
          {photos.length < MAX_BATCH && (
            <Button className="w-full" disabled={busy} onClick={() => picker.current?.click()} variant={photos.length ? 'outline' : 'primary'}>
              <ImagePlus size={19} aria-hidden="true" />
              {photos.length ? `사진 추가하기 (${photos.length}/${MAX_BATCH})` : '사진 고르기'}
            </Button>
          )}
          {photos.length > 0 && (
            <>
              {requiresCode && (
                <label className="block text-sm">
                  사진 코드
                  <input
                    className={`${FIELD} mt-1 h-12`}
                    placeholder="안내받은 코드를 입력해 주세요"
                    value={code}
                    onChange={(e) => setCode(e.target.value)}
                    autoComplete="off"
                    autoCapitalize="none"
                    spellCheck={false}
                    minLength={6}
                    maxLength={32}
                    pattern="[a-zA-Z0-9]{6,32}"
                    required
                    disabled={busy}
                  />
                </label>
              )}
              <label className="flex items-start gap-2.5 text-sm leading-relaxed">
                <input type="checkbox" checked={agreed} onChange={(e) => setAgreed(e.target.checked)}
                  className="mt-0.5 size-5 shrink-0 accent-accent" required disabled={busy} />
                사진 속 분들의 동의를 받았으며, 신랑·신부가 이 사진을 개인적으로 간직하는 데 동의합니다.
              </label>
              <Button variant="primary" type="submit" className="w-full" disabled={busy || !agreed || (requiresCode && code.length < 6)}>
                <Send size={17} aria-hidden="true" />
                {demo ? '전송 과정 미리보기' : sent ? `남은 ${photos.length - sent}장 보내기` : `사진 ${photos.length}장 보내기`}
              </Button>
            </>
          )}
        </>
      )}
    </form>
  )
}
