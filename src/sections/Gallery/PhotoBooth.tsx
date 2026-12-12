import { useRef, useState } from 'react'
import InvitationDialog from '@/components/InvitationDialog'
import { motion, useReducedMotion } from 'motion/react'
import Button from '@/components/Button'
import Mascot from '@/components/Mascot'
import PhotoFade from '@/components/PhotoFade'
import camera from '@/art/camera.svg?no-inline'
import { useHeartIcon } from '@/lib/useHeartIcon'
import { wedding } from '@/config/wedding'
import type { GalleryImage } from '@/config/types'
import { haptic } from '@/lib/haptic'
import { PHOTO_TRANSITION } from '@/lib/motion'
import { pickFour } from './prints'

export default function PhotoBooth() {
  const heart = useHeartIcon()
  const { gallery, couple } = wedding
  const dialog = useRef<HTMLDialogElement>(null)
  const [photos, setPhotos] = useState<GalleryImage[]>([])
  const reduce = useReducedMotion()
  if (gallery.images.length < 4) return null

  function print() {
    setPhotos(pickFour(gallery.images))
    haptic()
    if (!dialog.current?.open) dialog.current?.showModal()
  }

  return (
    <>
      <Button onClick={print} aria-haspopup="dialog" variant="primary" className="px-4">
        <img width="24" src={camera} alt="" />랜덤 네 컷
      </Button>
      <InvitationDialog ref={dialog} label="랜덤 네 컷" className="w-[min(92vw,430px)]" onClose={() => setPhotos([])}>
        <div className="flex flex-col items-center gap-7 px-5 pt-14 pb-6">
          <div aria-live="polite" className="w-[min(100%,48svh)]">
            {photos.length > 0 && (
              <motion.figure
                className="bg-white p-3 pb-4 shadow-[0_5px_24px_#24242e24,0_1px_2px_#24242e20]"
                initial={reduce ? false : { opacity: 0, y: -8, rotate: -1 }}
                animate={{ opacity: 1, y: 0, rotate: -3 }}
                transition={reduce ? { duration: 0 } : PHOTO_TRANSITION}
              >
                <div className="grid grid-cols-2 gap-1.5">
                  {photos.map((photo, slot) => (
                    <div key={slot} className="aspect-[9/10] w-full bg-surface">
                      <PhotoFade photo={photo} />
                    </div>
                  ))}
                </div>
                <figcaption className="mt-4 flex items-center justify-center gap-3 font-serif">
                  {couple.groom.name}<img width="16" src={heart} alt="그리고" />{couple.bride.name}
                </figcaption>
              </motion.figure>
            )}
          </div>
          <div className="flex items-end gap-4">
            <Mascot animal="seal" className="w-13" />
            <Button onClick={print} variant="primary" className="px-4">
              <img width="24" src={camera} alt="" />다시 뽑기
            </Button>
            <Mascot animal="squirrel" className="w-11" />
          </div>
        </div>
      </InvitationDialog>
    </>
  )
}
