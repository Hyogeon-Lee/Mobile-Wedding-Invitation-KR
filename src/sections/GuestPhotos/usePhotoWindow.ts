import { useEffect, useState } from 'react'
import { wedding } from '@/config/wedding'
import { configured, demo, getWindow, phaseAt, type PhotoWindow } from './api'

const eventTime = Date.parse(wedding.event.startsAt)

function shouldCheck() {
  return demo || (configured && !wedding.event.datePlaceholder &&
    (Date.now() >= eventTime || window.location.hash === '#photos'))
}

export function usePhotoWindow() {
  const [check, setCheck] = useState(shouldCheck)
  const [schedule, setSchedule] = useState<PhotoWindow | null>(null)
  const [phase, setPhase] = useState<ReturnType<typeof phaseAt> | 'error' | 'loading'>('loading')
  const [attempt, setAttempt] = useState(0)

  useEffect(() => {
    if (!configured || check || wedding.event.datePlaceholder) return
    const refresh = () => setCheck(shouldCheck())
    const id = window.setInterval(refresh, 30000)
    window.addEventListener('hashchange', refresh)
    document.addEventListener('visibilitychange', refresh)
    return () => {
      window.clearInterval(id)
      window.removeEventListener('hashchange', refresh)
      document.removeEventListener('visibilitychange', refresh)
    }
  }, [check])

  useEffect(() => {
    if (!check) return
    let live = true
    let stop = () => {}
    getWindow().then((data) => {
      if (!live) return
      const offset = data.now - Date.now()
      const update = () => setPhase(phaseAt(data, Date.now() + offset))
      setSchedule(data)
      update()
      const timer = window.setInterval(update, 15000)
      document.addEventListener('visibilitychange', update)
      stop = () => {
        window.clearInterval(timer)
        document.removeEventListener('visibilitychange', update)
      }
    }).catch(() => { if (live) setPhase('error') })
    return () => {
      live = false
      stop()
    }
  }, [check, attempt])

  if (!check) return null
  const retry = () => {
    setPhase('loading')
    setAttempt((n) => n + 1)
  }
  return { phase, schedule, retry }
}
