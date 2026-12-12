import { useState } from 'react'
import { useReducedMotion } from 'motion/react'
import seal from '@/art/seal.svg'
import squirrel from '@/art/squirrel.svg'
import tuxedo from '@/art/tuxedo.svg?no-inline'
import dress from '@/art/dress.svg?no-inline'
import sealWave from '@/art/poses/seal-wave.gif'
import sealCheer from '@/art/poses/seal-cheer.gif'
import sealBow from '@/art/poses/seal-bow.gif'
import squirrelWave from '@/art/poses/squirrel-wave.gif'
import squirrelCheer from '@/art/poses/squirrel-cheer.gif'
import squirrelBow from '@/art/poses/squirrel-bow.gif'
import { useHeartIcon } from '@/lib/useHeartIcon'
import { haptic } from '@/lib/haptic'
import './mascot.css'

const friends = {
  seal: {
    image: seal, name: '물개', outfit: tuxedo, label: '정장', width: 39, height: 39,
    poses: { wave: sealWave, cheer: sealCheer, bow: sealBow },
  },
  squirrel: {
    image: squirrel, name: '다람쥐', outfit: dress, label: '드레스', width: 35, height: 40,
    poses: { wave: squirrelWave, cheer: squirrelCheer, bow: squirrelBow },
  },
}

interface MascotProps {
  animal: keyof typeof friends
  className?: string
  pose?: 'wave' | 'cheer' | 'bow'
}

export default function Mascot({ animal, className = '', pose }: MascotProps) {
  const heart = useHeartIcon()
  const reduce = useReducedMotion()
  const [jump, setJump] = useState(0)
  const [dressed, setDressed] = useState(Boolean(pose))
  const friend = friends[animal]
  const gif = dressed && !reduce && pose ? friend.poses[pose] : undefined
  // Each GIF has seven transparent pixels on either side for the raised paws.
  const margin = 7 / friend.width * 100
  return (
    <button
      type="button"
      className={`mascot ${className}`}
      aria-label={pose ? `${friend.name} ${friend.label} 입히기` : `${friend.name}에게 하트 보내기`}
      aria-pressed={pose ? dressed : undefined}
      onClick={() => {
        haptic()
        if (pose) setDressed(!dressed)
        setJump((n) => n + 1)
      }}
    >
      <span key={jump} className={jump ? 'mascot-jump' : ''} style={{ aspectRatio: `${friend.width}/${friend.height}` }} aria-hidden="true">
        {gif ? (
          <img
            className="absolute bottom-0 max-w-none"
            style={{ left: `-${margin}%`, width: `${100 + 2 * margin}%`, imageRendering: 'pixelated' }}
            src={gif}
            loading={pose === 'wave' ? 'eager' : 'lazy'}
            alt=""
          />
        ) : <img src={friend.image} alt="" />}
        {jump > 0 && [-1, 0, 1].map((i) => (
          <img className="mascot-heart" key={i} src={heart} alt="" onAnimationEnd={i === 0 ? () => setJump(0) : undefined} />
        ))}
        {dressed && !gif && <img className="absolute inset-0" src={friend.outfit} alt="" />}
      </span>
    </button>
  )
}
