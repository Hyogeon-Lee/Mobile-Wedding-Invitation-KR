import type PhotoSwipe from 'photoswipe'
import type { SlideData } from 'photoswipe'
import { PHOTO_TRANSITION } from '@/lib/motion'

const duration = PHOTO_TRANSITION.duration * 1000
const easing = `cubic-bezier(${PHOTO_TRANSITION.ease.join(',')})`

type PhotoSwipeCtor = typeof PhotoSwipe

let modulePromise: Promise<PhotoSwipeCtor> | null = null

/**
 * Loads PhotoSwipe and its stylesheet on first use only, so neither is in the initial
 * bundle. A failed load clears the cache so the next tap retries.
 */
function loadPhotoSwipe(): Promise<PhotoSwipeCtor> {
  if (!modulePromise) {
    modulePromise = Promise.all([import('photoswipe'), import('photoswipe/style.css')]).then(([m]) => m.default)
    modulePromise.catch(() => {
      modulePromise = null
    })
  }
  return modulePromise
}

interface OpenLightboxOptions {
  dataSource: SlideData[]
  index: number
  /** Fired once the gallery has been removed from the DOM (close, Escape, swipe-down or destroy()). */
  onDestroy?: () => void
}

export async function openLightbox({ dataSource, index, onDestroy }: OpenLightboxOptions): Promise<PhotoSwipe> {
  const Ctor = await loadPhotoSwipe()
  let outgoing: HTMLDivElement | undefined

  // PhotoSwipe's buttons and arrow keys jump via goTo. Swipes have their own
  // momentum and should keep tracking the finger without a second transition.
  class AlbumViewer extends Ctor {
    override goTo(target: number) {
      if (!this.opener.isOpen || this.getLoopedIndex(target) === this.currIndex) return
      if (!outgoing && this.currSlide && this.container && this.options.showHideAnimationType !== 'none') {
        // Freeze zoom and pan before PhotoSwipe recycles the slide. On fast
        // clicks the new layer goes underneath any fade already in progress.
        outgoing = document.createElement('div')
        outgoing.inert = true
        outgoing.className = 'pointer-events-none absolute inset-0 bg-bg'
        outgoing.append(this.currSlide.container.cloneNode(true))
        this.container.after(outgoing)
      }
      super.goTo(target)
    }
  }

  const pswp = new AlbumViewer({
    dataSource: dataSource.map((photo) => ({ msrc: photo.src, ...photo })),
    index,
    bgOpacity: 1,
    easing,
    showAnimationDuration: duration,
    hideAnimationDuration: 1000,
    zoomAnimationDuration: 1000,
    closeOnVerticalDrag: true,
    pinchToClose: true,
    escKey: true,
    arrowKeys: true,
    trapFocus: true,
    returnFocus: true,
    counter: true,
    indexIndicatorSep: ' / ',
    preload: [1, 2],
    closeTitle: '닫기',
    zoomTitle: '확대',
    arrowPrevTitle: '이전 사진',
    arrowNextTitle: '다음 사진',
    errorMsg: '사진을 불러오지 못했습니다',
  })
  // The full-size image is mounted only after opening. Keep the thumbnail
  // visible across PhotoSwipe's default one-second placeholder timeout.
  pswp.addFilter('isKeepingPlaceholder', (keep) => keep || !pswp.opener.isOpen)

  function revealCurrent() {
    if (!outgoing || pswp.currSlide?.content.isLoading()) return
    const layer = outgoing
    outgoing = undefined
    const fade = layer.animate({ opacity: [1, 0] }, { duration, easing, fill: 'forwards' })
    fade.onfinish = () => layer.remove()
  }

  pswp.on('change', revealCurrent)
  pswp.on('loadComplete', ({ slide }) => {
    if (slide === pswp.currSlide) revealCurrent()
  })
  if (onDestroy) pswp.on('destroy', onDestroy)
  pswp.init()
  // Lenis listens on window, so mark the overlay to keep wheel events over it from scrolling the page
  pswp.element?.setAttribute('data-lenis-prevent', '')
  return pswp
}
