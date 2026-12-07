import { Bus, BusFront, Car, ParkingCircle, TrainFront, type LucideIcon } from 'lucide-react'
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

const TRANSPORT_ICON: Record<TransportKey, LucideIcon> = {
  subway: TrainFront,
  bus: Bus,
  car: Car,
  parking: ParkingCircle,
  shuttle: BusFront,
}

const navLinkClass =
  'pressable inline-flex min-h-12 w-full items-center justify-center rounded-full bg-[rgb(55_118_86/0.08)] px-1 py-2 leading-tight ' +
  'text-[0.9375rem] font-medium text-ink select-none hover:bg-[rgb(55_118_86/0.12)] active:bg-[rgb(55_118_86/0.16)] contrast-more:shadow-[inset_0_0_0_1px_var(--color-line)] ' +
  'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent'
/** App-scheme links: an iOS long-press "Open in New Tab" would open a dead scheme URL */
const appLinkClass = `${navLinkClass} [-webkit-touch-callout:none]`

function MapFallback({ label }: { label: string }) {
  return (
    <div className="relative size-full">
      <img src={asset(FALLBACK_IMAGE)} alt="" className="size-full object-cover" />
      <div className="absolute inset-0 flex items-center justify-center p-6">
        <p className="rounded-full border border-line bg-white/85 px-4 py-2 text-center text-[0.9375rem] text-ink">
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
    <Section
      id="location"
      eyebrow={location.eyebrow}
      title={location.title}
      top="sm"
      bottom="sm"
    >
      <Reveal className="flex items-center gap-3">
        <div className="min-w-max flex-1 break-keep">
          <p className="font-serif text-[1.375rem] leading-snug whitespace-nowrap text-ink">{venueName}</p>
          {hall.trim() && <p className="mt-1 text-[0.9375rem] text-ink">{hall}</p>}
          <p className="mt-4 text-[0.9375rem] leading-[1.8] whitespace-pre text-ink-muted">{address}</p>
          {addressJibun && <p className="mt-0.5 text-[0.9375rem] leading-[1.8] whitespace-nowrap text-ink-muted">(지번) {addressJibun}</p>}
          <div className="mt-4 flex">
            <CopyButton text={singleLineAddress} label="주소 복사" successMessage="주소가 복사되었습니다" />
          </div>
        </div>
        {location.images.length > 0 && (
          <div className="w-[32%] min-w-0 space-y-3">
            {location.images.map((image) => (
              <img
                key={image.src}
                src={image.src}
                width={image.width}
                height={image.height}
                alt={image.alt}
                loading="lazy"
                decoding="async"
                className="block h-auto w-full rounded-xl"
              />
            ))}
          </div>
        )}
      </Reveal>

      <Reveal delay={REVEAL_STEP} className="mt-10">
        {hasKey && (
          <>
            <div
              ref={mapBoxRef}
              className="relative mb-4 aspect-4/3 overflow-hidden rounded-2xl bg-mint"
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
            {coords.placeholder && <p className="-mt-1 mb-4 text-center text-[0.9375rem] text-ink-muted">{PLACEHOLDER_COORDS_LABEL}</p>}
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
          <p className="mt-3 text-center">
            <a
              href={naverWebHref}
              target="_blank"
              rel="noopener noreferrer"
              className="pressable inline-flex min-h-11 items-center px-2 text-[0.9375rem] text-ink-muted underline underline-offset-4 active:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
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
            className="mt-6 block h-auto w-full rounded-2xl"
          />
        )}
      </Reveal>

      {entries.length > 0 && (
        <Reveal delay={REVEAL_STEP * 2} className="mt-10">
          <dl className="divide-y divide-line rounded-2xl bg-sand pl-4">
            {entries.map(({ key, label, lines }) => {
              const Icon = TRANSPORT_ICON[key]
              return (
                <div key={key} className="py-5 pr-4">
                  <dt className="flex items-center gap-3 text-[1rem] font-semibold text-ink">
                    <span aria-hidden="true" className="flex size-8 shrink-0 items-center justify-center rounded-[9px] bg-accent-tint text-accent">
                      <Icon size={17} strokeWidth={1.75} />
                    </span>
                    {label}
                  </dt>
                  <dd className="mt-3 min-w-0">
                    {lines.map((line, i) => (
                      <p key={i} className="text-[0.9375rem] leading-[1.8] text-ink-muted">
                        {line}
                      </p>
                    ))}
                    {location.transportLinks?.[key] && (
                      <a
                        href={location.transportLinks[key]}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="pressable mt-2 inline-flex min-h-11 items-center text-[0.875rem] text-accent underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
                      >
                        네이버 지도에서 {label} 안내 보기
                      </a>
                    )}
                  </dd>
                </div>
              )
            })}
          </dl>
        </Reveal>
      )}
    </Section>
  )
}
