import { useContext } from 'react'
import heart from '@/art/heart.svg'
import roseHeart from '@/art/rose-heart.svg?no-inline'
import { ThemeContext } from './theme'

export function useHeartIcon() {
  return useContext(ThemeContext) === 'groom' ? roseHeart : heart
}
