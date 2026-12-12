import { useEffect, useState } from 'react'
import { daysUntil } from './date'

const REFRESH_MS = 60_000

export function useDaysUntil(startsAt: string) {
  const [days, setDays] = useState(() => daysUntil(startsAt))
  useEffect(() => {
    const refresh = () => setDays(daysUntil(startsAt))
    refresh()
    const id = window.setInterval(refresh, REFRESH_MS)
    // In-app browsers pause timers in the background, so recompute when the tab returns
    const onVisibility = () => {
      if (document.visibilityState === 'visible') refresh()
    }
    document.addEventListener('visibilitychange', onVisibility)
    return () => {
      window.clearInterval(id)
      document.removeEventListener('visibilitychange', onVisibility)
    }
  }, [startsAt])
  return days
}
