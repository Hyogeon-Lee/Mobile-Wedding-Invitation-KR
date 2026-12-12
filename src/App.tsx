import { lazy, Suspense } from 'react'
import { MotionConfig } from 'motion/react'
import { ToastProvider } from '@/components/Toast'
import InvitationTheme from '@/components/InvitationTheme'
import SmoothScroll from '@/components/SmoothScroll'
import { wedding } from '@/config/wedding'
import Cover from '@/sections/Cover'
import Controls from '@/sections/Cover/Controls'
import Greeting from '@/sections/Greeting'
import { usePhotoWindow } from '@/sections/GuestPhotos/usePhotoWindow'
import Family from '@/sections/Family'
import Calendar from '@/sections/Calendar'
import Gallery from '@/sections/Gallery'
import Location from '@/sections/Location'
import Account from '@/sections/Account'
import Rsvp from '@/sections/Rsvp'
import Guestbook from '@/sections/Guestbook'
import Share from '@/sections/Share'
import Footer from '@/sections/Footer'
import Interlude from '@/sections/Interlude'

const GuestPhotos = lazy(() => import('@/sections/GuestPhotos'))

const s = {
  cover: wedding.cover.enabled,
  greeting: wedding.greeting.enabled,
  family: wedding.family.enabled,
  calendar: wedding.calendar.enabled,
  gallery: wedding.gallery.enabled,
  location: wedding.location.enabled,
  account: wedding.account.enabled,
  rsvp: wedding.rsvp.enabled,
  guestbook: wedding.guestbook.enabled,
  share: wedding.share.enabled,
  footer: wedding.footer.enabled,
}

// Sections stay direct children of <main>: the cover's scroll cue targets the next sibling that is not aria-hidden
export default function App() {
  const photos = usePhotoWindow()
  return (
    <MotionConfig reducedMotion="user">
      <ToastProvider>
        <SmoothScroll>
          <InvitationTheme>
            {s.cover && <Controls showPhotos={photos?.phase === 'open'} />}
            <main className="app-frame">
              {s.cover && <Cover />}
              {photos && (
                <Suspense fallback={<section id="photos" aria-busy="true" />}>
                  <GuestPhotos {...photos} />
                </Suspense>
              )}
              {s.greeting && <Greeting />}
              {s.family && <Family />}
              {s.gallery && <Gallery />}
              {s.calendar && <Calendar />}
              <Interlude index={0} />
              {s.location && <Location />}
              {s.account && <Account />}
              {s.rsvp && <Rsvp />}
              <Interlude index={1} />
              {s.guestbook && <Guestbook />}
              {s.share && <Share />}
              {s.footer && <Footer />}
            </main>
          </InvitationTheme>
        </SmoothScroll>
      </ToastProvider>
    </MotionConfig>
  )
}
