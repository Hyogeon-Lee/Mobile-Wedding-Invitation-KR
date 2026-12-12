import { useState } from 'react'
import seal from '@/art/seal.svg'
import squirrel from '@/art/squirrel.svg'
import tuxedo from '@/art/tuxedo.svg?no-inline'
import dress from '@/art/dress.svg?no-inline'
import { useHeartIcon } from '@/lib/useHeartIcon'
import { haptic } from '@/lib/haptic'
import './mascot.css'

const friends = {
  seal: { image: seal, name: '물개', outfit: tuxedo, label: '정장' },
  squirrel: { image: squirrel, name: '다람쥐', outfit: dress, label: '드레스' },
}

interface MascotProps {
  animal: keyof typeof friends
  className?: string
  weddingLook?: boolean
}

export default function Mascot({ animal, className = '', weddingLook = false }: MascotProps) {
  const heart = useHeartIcon()
  const [jump, setJump] = useState(0)
  const [dressed, setDressed] = useState(weddingLook)
  const friend = friends[animal]
  return (
    <button
      type="button"
      className={`mascot ${className}`}
      aria-label={weddingLook ? `${friend.name} ${friend.label} 입히기` : `${friend.name}에게 하트 보내기`}
      aria-pressed={weddingLook ? dressed : undefined}
      onClick={() => {
        haptic()
        if (weddingLook) setDressed(!dressed)
        setJump((n) => n + 1)
      }}
    >
      <span key={jump} className={jump ? 'mascot-jump' : ''} aria-hidden="true">
        <img src={friend.image} alt="" />
        {jump > 0 && [-1, 0, 1].map((i) => (
          <img className="mascot-heart" key={i} src={heart} alt="" onAnimationEnd={i === 0 ? () => setJump(0) : undefined} />
        ))}
        {dressed && <img className="absolute inset-0" src={friend.outfit} alt="" />}
      </span>
    </button>
  )
}
