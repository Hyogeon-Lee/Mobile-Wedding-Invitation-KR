import { useContext } from 'react'
import { AudioLines, Menu, Music2, CalendarPlus, Check, ChevronDown, ChevronLeft, ChevronRight, ChevronUp, Copy, LayoutGrid, X } from 'lucide-react'
import { Menu as PixelMenu } from 'pixelarticons/react/Menu.js'
import { Music } from 'pixelarticons/react/Music.js'
import { Volume2 } from 'pixelarticons/react/Volume2.js'
import { Calendar } from 'pixelarticons/react/Calendar.js'
import { Check as PixelCheck } from 'pixelarticons/react/Check.js'
import { ChevronDown as PixelDown } from 'pixelarticons/react/ChevronDown.js'
import { ChevronLeft as PixelLeft } from 'pixelarticons/react/ChevronLeft.js'
import { ChevronRight as PixelRight } from 'pixelarticons/react/ChevronRight.js'
import { ChevronUp as PixelUp } from 'pixelarticons/react/ChevronUp.js'
import { Close } from 'pixelarticons/react/Close.js'
import { Copy as PixelCopy } from 'pixelarticons/react/Copy.js'
import { Grid2x22 } from 'pixelarticons/react/Grid2x22.js'
import { ThemeContext } from '@/lib/theme'

const icons = {
  calendar: [Calendar, CalendarPlus],
  check: [PixelCheck, Check],
  close: [Close, X],
  copy: [PixelCopy, Copy],
  down: [PixelDown, ChevronDown],
  grid: [Grid2x22, LayoutGrid],
  left: [PixelLeft, ChevronLeft],
  menu: [PixelMenu, Menu],
  music: [Music, Music2],
  volume: [Volume2, AudioLines],
  right: [PixelRight, ChevronRight],
  up: [PixelUp, ChevronUp],
} as const

interface Props {
  name: keyof typeof icons
  size: number
  strokeWidth?: number
  className?: string
}

/** Decorative icons inherit their label and colour from the containing control. */
export default function ThemeIcon({ name, size, strokeWidth, className }: Props) {
  const [Pixel, Classic] = icons[name]
  const pixels = size >= 20 ? 24 : size
  return useContext(ThemeContext) === 'groom'
    ? <Pixel width={pixels} height={pixels} className={className} aria-hidden="true" />
    : <Classic size={size} strokeWidth={strokeWidth} className={className} aria-hidden="true" />
}
