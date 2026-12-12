import type { QuickSection } from '@/components/QuickLinks'
import { wedding } from '@/config/wedding'

const shortcuts: QuickSection[] = ['calendar', 'location', 'rsvp']
export const quickSections = shortcuts.filter((id) => wedding[id].enabled)
