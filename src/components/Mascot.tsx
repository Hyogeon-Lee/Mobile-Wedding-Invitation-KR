import { useState } from 'react'
import seal from '@/art/seal.svg'
import squirrel from '@/art/squirrel.svg'
import heart from '@/art/heart.svg'
import { haptic } from '@/lib/haptic'
import './mascot.css'

const friends = {
  seal: { image: seal, name: '물개' },
  squirrel: { image: squirrel, name: '다람쥐' },
}

export default function Mascot({ animal, className = '' }: { animal: keyof typeof friends; className?: string }) {
  const [jump, setJump] = useState(0)
  const friend = friends[animal]
  return (
    <button
      type="button"
      className={`mascot ${className}`}
      aria-label={`${friend.name}에게 하트 보내기`}
      onClick={() => {
        haptic()
        setJump((n) => n + 1)
      }}
    >
      <span key={jump} className={jump ? 'mascot-jump' : ''} aria-hidden="true">
        <img src={friend.image} alt="" />
        {jump > 0 && [-1, 0, 1].map((i) => (
          <img className="mascot-heart" key={i} src={heart} alt="" onAnimationEnd={i === 0 ? () => setJump(0) : undefined} />
        ))}
      </span>
    </button>
  )
}
