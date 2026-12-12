import { useContext } from 'react'
import heart from '@/art/heart.svg'
import skyHeart from '@/art/sky-heart.svg'
import { ThemeContext } from './theme'

export function useHeartIcon() {
  return useContext(ThemeContext) === 'groom' ? skyHeart : heart
}
