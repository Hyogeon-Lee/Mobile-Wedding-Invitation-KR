import { createContext } from 'react'

export type Theme = 'groom' | 'bride'
export const ThemeContext = createContext<Theme>('groom')

export function readTheme(search: string): Theme {
  return new URLSearchParams(search).get('theme') === 'bride' ? 'bride' : 'groom'
}

export function themeUrl(href: string, theme: Theme): string {
  const url = new URL(href)
  url.searchParams.set('theme', theme)
  return url.href
}
