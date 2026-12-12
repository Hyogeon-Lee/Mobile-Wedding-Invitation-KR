import { lazy, Suspense, useCallback, useEffect, useId, useMemo, useRef, useState } from 'react'
import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import { useLenis } from 'lenis/react'
import { ChevronUp, LayoutGrid } from 'lucide-react'
import type PhotoSwipe from 'photoswipe'
import type { Photo } from 'react-photo-album'
import 'react-photo-album/rows.css'
import PhotoBooth from './PhotoBooth'
import PhotoStack from './PhotoStack'
import Button from '@/components/Button'
import Reveal from '@/components/Reveal'
import Section from '@/components/Section'
import { useToast } from '@/components/toast-context'
import type { GalleryImage } from '@/config/types'
import { wedding } from '@/config/wedding'
import { PHOTO_TRANSITION } from '@/lib/motion'
import { toSlides } from './layout'
import { openLightbox } from './lightbox'

const RowsPhotoAlbum = lazy(async () => {
  const album = await import('react-photo-album')
  return { default: album.RowsPhotoAlbum }
})

const FRAME =
  'pressable block ' +
  'focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent'

// Rows keep each photo's own ratio and fill the width exactly; the row height tracks the width so phones get 3-4 photos per row
const rowHeight = (width: number) => width / 2.4

const toPhotos = (images: readonly GalleryImage[]): Photo[] =>
  images.map(({ src, width, height, alt }) => ({ src, width, height, alt, label: `${alt} 크게 보기` }))

interface AlbumProps {
  images: readonly GalleryImage[]
  pending: number | null
  onOpen: (index: number) => void
  tileRef: (index: number, el: HTMLButtonElement | null) => void
}

function Album({ images, pending, onOpen, tileRef }: AlbumProps) {
  const photos = useMemo(() => toPhotos(images), [images])
  return (
    <RowsPhotoAlbum
      photos={photos}
      spacing={4}
      componentsProps={{ image: { loading: 'lazy', decoding: 'async' } }}
      targetRowHeight={rowHeight}
      rowConstraints={{ maxPhotos: 4 }}
      onClick={({ index }) => onOpen(index)}
      render={{
        button: (props, { index }) => (
          <button
            {...props}
            ref={(el) => tileRef(index, el)}
            aria-busy={pending === index || undefined}
            className={`${props.className} ${FRAME}`}
          />
        ),
      }}
    />
  )
}

export default function Gallery() {
  const { eyebrow, title, images } = wedding.gallery
  const reduce = useReducedMotion()
  const toast = useToast()
  const lenis = useLenis()
  const gridId = useId()
  const [active, setActive] = useState(0)

  const [expanded, setExpanded] = useState(false)
  const [pending, setPending] = useState<number | null>(null)
  const pswpRef = useRef<PhotoSwipe | null>(null)
  const openingRef = useRef(false)
  const mountedRef = useRef(true)
  const tilesRef = useRef<(HTMLButtonElement | null)[]>([])

  const slides = useMemo(() => toSlides(images), [images])

  const setTileRef = useCallback((index: number, el: HTMLButtonElement | null) => {
    tilesRef.current[index] = el
  }, [])

  const open = useCallback(
    async (index: number, frame?: HTMLDivElement) => {
      if (openingRef.current || pswpRef.current) return
      openingRef.current = true
      setPending(index)
      try {
        const pswp = await openLightbox({
          dataSource: slides.map((s, i) => ({
            ...s,
            element: frame ?? tilesRef.current[i] ?? undefined,
            thumbCropped: Boolean(frame) && s.width <= s.height,
          })),
          index,
          onDestroy: () => {
            pswpRef.current = null
            lenis?.start()
          },
        })
        if (!mountedRef.current) {
          pswp.destroy()
          return
        }
        pswpRef.current = pswp
        // Let the deck catch up behind the viewer before the closing transition.
        setActive(index)
        pswp.on('change', () => setActive(pswp.currIndex))
        lenis?.stop()
      } catch {
        if (mountedRef.current) toast.show('사진 보기를 불러오지 못했습니다. 다시 눌러 주세요.')
      } finally {
        openingRef.current = false
        if (mountedRef.current) setPending(null)
      }
    },
    [slides, lenis, toast],
  )

  // Destroy any open lightbox on unmount, its onDestroy restores Lenis
  useEffect(() => {
    mountedRef.current = true
    return () => {
      mountedRef.current = false
      pswpRef.current?.destroy()
      pswpRef.current = null
    }
  }, [])

  if (images.length === 0) return null

  return (
    <Section id="gallery" eyebrow={eyebrow} title={title} top="sm" bottom="sm">
      <Reveal>
        <PhotoStack
          images={images}
          active={active}
          busy={pending !== null}
          onChange={setActive}
          onOpen={(frame) => open(active, frame)}
        />
      </Reveal>

      <div className="mt-5 flex flex-wrap justify-center gap-2">
        <PhotoBooth />
        {images.length > 1 && (
          <Button
            variant="outline"
            className="px-4"
            onClick={() => setExpanded((v) => !v)}
            aria-expanded={expanded}
            aria-controls={expanded ? gridId : undefined}
          >
            {expanded ? <ChevronUp size={17} aria-hidden="true" /> : <LayoutGrid size={17} aria-hidden="true" />}
            {expanded ? '접기' : '모아 보기'}
          </Button>
        )}
      </div>

      <AnimatePresence initial={false}>
        {expanded && (
          <motion.div
            id={gridId}
            className="mt-7"
            initial={reduce ? false : { opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, transition: { duration: reduce ? 0 : 0.35 } }}
            transition={reduce ? { duration: 0 } : PHOTO_TRANSITION}
          >
            <Suspense fallback={<p role="status" className="text-center text-ink-muted">사진을 불러오고 있어요…</p>}>
              <Album images={images} pending={pending} onOpen={open} tileRef={setTileRef} />
            </Suspense>
          </motion.div>
        )}
      </AnimatePresence>
    </Section>
  )
}
