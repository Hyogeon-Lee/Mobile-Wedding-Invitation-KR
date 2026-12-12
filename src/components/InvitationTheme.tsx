import { useEffect, useLayoutEffect, useState, type ReactNode } from 'react'
import { flushSync } from 'react-dom'
import { useReducedMotion } from 'motion/react'
import { useLenis } from 'lenis/react'
import { readTheme, themeUrl, ThemeContext, type Theme } from '@/lib/theme'
import './theme.css'

const choices = { groom: '신랑 취향', bride: '신부 취향' } as const
const currentTheme = () => readTheme(window.location.search)

export default function InvitationTheme({ children }: { children: ReactNode }) {
  const [theme, setTheme] = useState(currentTheme)
  const reduce = useReducedMotion()
  const lenis = useLenis()

  useLayoutEffect(() => {
    document.documentElement.dataset.theme = theme
  }, [theme])

  useEffect(() => {
    const restore = () => setTheme(currentTheme())
    window.addEventListener('popstate', restore)
    return () => window.removeEventListener('popstate', restore)
  }, [])

  function choose(next: Theme) {
    if (next === theme) return
    const update = () => {
      // Keep the section being read in place when earlier photos and headings resize.
      const sections = document.querySelectorAll<HTMLElement>('.app-frame > section, .app-frame > footer')
      const anchor = Array.from(sections).find(el => el.getBoundingClientRect().bottom > 100)
      const before = anchor?.getBoundingClientRect().top ?? 0
      window.history.replaceState(window.history.state, '', themeUrl(window.location.href, next))
      flushSync(() => setTheme(next))
      if (!anchor || anchor.id === 'cover') return
      const target = window.scrollY + anchor.getBoundingClientRect().top - before
      if (lenis) {
        lenis.resize()
        lenis.scrollTo(target, { immediate: true })
      } else window.scrollTo({ top: target, behavior: 'instant' })
    }
    if (!reduce && document.startViewTransition) document.startViewTransition(update)
    else update()
  }

  return (
    <ThemeContext value={theme}>
      <div className="theme-switch" role="group" aria-label="청첩장 디자인">
        {(['groom', 'bride'] as const).map(key => (
          <button key={key} type="button" aria-pressed={theme === key} onClick={() => choose(key)}>
            {choices[key]}
          </button>
        ))}
      </div>
      {children}
    </ThemeContext>
  )
}
