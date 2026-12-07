import { Bus, BusFront, Car, ChevronRight, ParkingCircle, TrainFront, type LucideIcon } from 'lucide-react'
import { useInView } from 'motion/react'
import { lazy, Suspense, useCallback, useMemo, useRef, useState, type MouseEvent } from 'react'
import CopyButton from '@/components/CopyButton'
import Reveal from '@/components/Reveal'
import Section from '@/components/Section'
import { useToast } from '@/components/toast-context'
import { wedding } from '@/config/wedding'
import { asset } from '@/lib/env'
import { REVEAL_STEP } from '@/lib/motion'
import { kakaoKey, siteUrl } from '@/lib/kakao'
import MapBoundary from './MapBoundary'
import {
  androidIntentUrl,
  hostOf,
  isAndroidUserAgent,
  kakaoNaviUrl,
  NAVER_MAP_PACKAGE,
  naverAppUrl,
  naverWebUrl,
  TMAP_PACKAGE,
  TMAP_STORE_URL,
  tmapUrl,
} from './links'
import { openAppScheme } from '@/lib/openApp'
import { transportEntries, type TransportKey } from './transport'

const KakaoMap = lazy(() => import('./KakaoMap'))

const FALLBACK_IMAGE = 'images/map-fallback.svg'
const MAP_FAILED_LABEL = '지도를 불러오지 못했습니다'
const LOADING_LABEL = '지도를 불러오는 중'
const PLACEHOLDER_COORDS_LABEL = '지도 위치는 예식장 확정 후 정확히 표시됩니다'
const TMAP_MISSING = '티맵 앱이 설치되어 있어야 합니다'
const NAVER_MISSING = '네이버지도 앱이 설치되어 있어야 합니다'
/** iOS can keep the page visible while it asks "Open in app?", so wait longer than the default */
const APP_TIMEOUT_MS = 2500
/** Loads the map chunk, SDK and tiles shortly before the box scrolls into view */
const MAP_PRELOAD_MARGIN = '300px 0px'
const IS_ANDROID = typeof navigator !== 'undefined' && isAndroidUserAgent(navigator.userAgent)

const TRANSPORT_ICON: Record<TransportKey, { Icon: LucideIcon; tile: string }> = {
  subway: { Icon: TrainFront, tile: 'bg-tile-green' },
  bus: { Icon: Bus, tile: 'bg-tile-blue' },
  car: { Icon: Car, tile: 'bg-tile-indigo' },
  parking: { Icon: ParkingCircle, tile: 'bg-tile-gray' },
  shuttle: { Icon: BusFront, tile: 'bg-tile-orange' },
}

const FOCUS_RING = 'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent-fill'
const navLinkClass =
  'pressable inline-flex min-h-13 w-full items-center justify-center rounded-2xl bg-fill px-1 py-2 leading-tight ' +
  `text-subhead font-semibold text-accent select-none hover:bg-fill-strong active:bg-fill-strong [--press-scale:0.95] ${FOCUS_RING}`
/** App-scheme links: an iOS long-press "Open in New Tab" would open a dead scheme URL */
const appLinkClass = `${navLinkClass} [-webkit-touch-callout:none]`

function MapFallback({ label }: { label: string }) {
  return (
    <div className="relative size-full">
      <img src={asset(FALLBACK_IMAGE)} alt="" className="size-full object-cover" />
      <div className="absolute inset-0 flex items-center justify-center p-6">
        <p className="rounded-full bg-white/90 px-4 py-2 text-center text-subhead text-ink shadow-[0_0_0_0.5px_rgb(0_0_0/0.08)]">
          {label}
        </p>
      </div>
    </div>
  )
}

export default function Location() {
  const { event, location } = wedding
  const { transport } = location
  const { venueName, hall, address, addressJibun, coords } = event
  const singleLineAddress = address.replace(/\s+/g, ' ')
  const toast = useToast()
  const [mapFailed, setMapFailed] = useState(false)
  const onMapError = useCallback(() => setMapFailed(true), [])
  const mapBoxRef = useRef<HTMLDivElement>(null)
  const mapNear = useInView(mapBoxRef, { once: true, margin: MAP_PRELOAD_MARGIN })

  const place = { name: venueName, lat: coords.lat, lng: coords.lng }
  const appName = useMemo(() => hostOf(siteUrl()) || window.location.host, [])
  const kakaoHref = kakaoNaviUrl(place)
  const naverHref = naverAppUrl(place, appName)
  const naverWebHref = event.naverMapUrl || naverWebUrl(singleLineAddress)
  const tmapHref = tmapUrl(place)
  const entries = transportEntries(transport)

  // On Android the OS picks app or fallback from the intent URL, and elsewhere a timer guesses
  const openNaver = (e: MouseEvent<HTMLAnchorElement>) => {
    e.preventDefault()
    openAppScheme(naverHref, { timeoutMs: APP_TIMEOUT_MS, onFail: () => toast.show(NAVER_MISSING) })
  }
  const openTmap = (e: MouseEvent<HTMLAnchorElement>) => {
    e.preventDefault()
    openAppScheme(tmapHref, { timeoutMs: APP_TIMEOUT_MS, onFail: () => toast.show(TMAP_MISSING) })
  }
  const naverLinkProps = event.naverMapUrl
    ? { href: naverWebHref, target: '_blank', rel: 'noopener noreferrer' }
    : IS_ANDROID
      ? { href: androidIntentUrl(naverHref, NAVER_MAP_PACKAGE, naverWebHref) }
      : { href: naverHref, onClick: openNaver }
  const tmapLinkProps = IS_ANDROID
    ? { href: androidIntentUrl(tmapHref, TMAP_PACKAGE, TMAP_STORE_URL) }
    : { href: tmapHref, onClick: openTmap }

  const hasKey = kakaoKey.length > 0
  const showMap = hasKey && !mapFailed

  return (
    <Section id="location" eyebrow={location.eyebrow} title={location.title}>
      <Reveal className="tile p-5">
        <p className="font-serif text-title-2 text-ink">{venueName}</p>
        {hall.trim() && <p className="mt-0.5 text-subhead text-ink">{hall}</p>}
        <p className="mt-2 text-subhead whitespace-pre-line text-ink-muted">{address}</p>
        {addressJibun && <p className="text-subhead text-ink-muted">(지번) {addressJibun}</p>}
        <div className="mt-4 flex">
          <CopyButton text={singleLineAddress} label="주소 복사" successMessage="주소가 복사되었습니다" className="[--color-fill:var(--color-bg)]" />
        </div>
        {location.images.length > 0 && (
          <div className="mt-5 grid grid-cols-2 gap-2">
            {location.images.map((image) => (
              <img
                key={image.src}
                src={image.src}
                width={image.width}
                height={image.height}
                alt={image.alt}
                loading="lazy"
                decoding="async"
                className="block aspect-square w-full rounded-xl object-cover"
              />
            ))}
          </div>
        )}
      </Reveal>

      <Reveal delay={REVEAL_STEP} className="mt-3">
        {hasKey && (
          <>
            <div
              ref={mapBoxRef}
              className="relative mb-3 aspect-4/3 overflow-hidden rounded-[1.75rem] bg-bg-grouped"
              data-lenis-prevent
            >
              {showMap && mapNear ? (
                <MapBoundary fallback={<MapFallback label={MAP_FAILED_LABEL} />}>
                  <Suspense fallback={<MapFallback label={LOADING_LABEL} />}>
                    <KakaoMap
                      appkey={kakaoKey}
                      lat={coords.lat}
                      lng={coords.lng}
                      title={venueName}
                      placeholder={<MapFallback label={LOADING_LABEL} />}
                      onError={onMapError}
                    />
                  </Suspense>
                </MapBoundary>
              ) : (
                <MapFallback label={showMap ? LOADING_LABEL : MAP_FAILED_LABEL} />
              )}
            </div>
            {coords.placeholder && <p className="mb-3 text-center text-subhead text-ink-muted">{PLACEHOLDER_COORDS_LABEL}</p>}
          </>
        )}

        <ul className="grid grid-cols-3 gap-2" aria-label="길찾기">
          <li>
            <a href={kakaoHref} target="_blank" rel="noopener noreferrer" className={navLinkClass}>
              카카오맵
            </a>
          </li>
          <li>
            <a {...naverLinkProps} className={appLinkClass}>
              네이버지도
            </a>
          </li>
          <li>
            <a {...tmapLinkProps} className={appLinkClass}>
              티맵
            </a>
          </li>
        </ul>
        {!IS_ANDROID && !event.naverMapUrl && (
          <p className="mt-2 text-center">
            <a
              href={naverWebHref}
              target="_blank"
              rel="noopener noreferrer"
              className={`pressable inline-flex min-h-11 items-center px-2 text-subhead text-accent ${FOCUS_RING}`}
            >
              네이버지도 웹에서 보기
            </a>
          </p>
        )}
        {location.route && (
          <img
            src={location.route.src}
            width={location.route.width}
            height={location.route.height}
            alt={location.route.alt}
            loading="lazy"
            decoding="async"
            className="mt-3 block h-auto w-full rounded-[1.75rem]"
          />
        )}
      </Reveal>

      {entries.length > 0 && (
        <Reveal delay={REVEAL_STEP * 2} className="mt-8">
          <ul className="tile overflow-hidden">
            {entries.map(({ key, label, lines }, i) => {
              const { Icon, tile } = TRANSPORT_ICON[key]
              return (
                <li key={key} className="flex gap-3.5 pl-4">
                  <span aria-hidden="true" className={`mt-4 flex size-8 shrink-0 items-center justify-center rounded-[9px] text-white ${tile}`}>
                    <Icon size={18} strokeWidth={2} />
                  </span>
                  {/* The separator starts after the icon, as in iOS grouped lists */}
                  <div className={`min-w-0 flex-1 py-4 pr-4 ${i > 0 ? 'border-t border-line' : ''}`}>
                    <h3 className="text-headline text-ink">{label}</h3>
                    <div className="mt-1">
                      {lines.map((line, li) => (
                        <p key={li} className="text-subhead text-ink-muted">
                          {line}
                        </p>
                      ))}
                      {location.transportLinks?.[key] && (
                        <a
                          href={location.transportLinks[key]}
                          target="_blank"
                          rel="noopener noreferrer"
                          className={`pressable -mb-2 inline-flex min-h-11 items-center gap-0.5 text-subhead text-accent ${FOCUS_RING}`}
                        >
                          네이버 지도에서 {label} 안내 보기
                          <ChevronRight size={16} strokeWidth={2.25} aria-hidden="true" />
                        </a>
                      )}
                    </div>
                  </div>
                </li>
              )
            })}
          </ul>
        </Reveal>
      )}
    </Section>
  )
}
