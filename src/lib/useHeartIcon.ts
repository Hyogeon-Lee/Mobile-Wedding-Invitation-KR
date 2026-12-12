import { useContext } from 'react'
import heart from '@/art/heart.svg'
import silverHeart from '@/art/silver-heart.svg'
import { ThemeContext } from './theme'

export function useHeartIcon() {
  return useContext(ThemeContext) === 'groom' ? silverHeart : heart
}
