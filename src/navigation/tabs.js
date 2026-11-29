import { House, HeartPulse, Pill, CalendarDays, Users } from 'lucide-react-native'

// Reusable bottom-tab navigation configuration.
//
// Same 5 tabs, same icons, same order for both roles ("navigation should remain
// familiar and consistent"). Role-specific screens live behind identical slots.
// Extra screens (senior Talk + Emergency; family Voice Bridge + Care Tasks +
// Senior Profile) remain reachable from Home / Family, just not as bottom tabs.

export const TAB_ICONS = {
  home: House,
  health: HeartPulse,
  medicines: Pill,
  appointments: CalendarDays,
  family: Users,
}

export const SENIOR_TABS = [
  { name: 'home', label: 'Home', href: '/(senior)/home', icon: House },
  { name: 'health', label: 'Health', href: '/(senior)/health-history', icon: HeartPulse },
  { name: 'medicines', label: 'Medicines', href: '/(senior)/medicines', icon: Pill },
  { name: 'appointments', label: 'Appointments', href: '/(senior)/appointments', icon: CalendarDays },
  { name: 'family', label: 'Family', href: '/(senior)/family', icon: Users },
]

export const FAMILY_TABS = [
  { name: 'home', label: 'Home', href: '/(family)/dashboard', icon: House },
  { name: 'health', label: 'Health', href: '/(family)/health-timeline', icon: HeartPulse },
  { name: 'medicines', label: 'Medicines', href: '/(family)/medicines', icon: Pill },
  { name: 'appointments', label: 'Appointments', href: '/(family)/appointments', icon: CalendarDays },
  { name: 'family', label: 'Family', href: '/(family)/family', icon: Users },
]

export function isActive(pathname, href) {
  // normalise: strip route groups + trailing slashes
  const norm = (p) =>
    p
      .replace(/\(([^)]+)\)/g, '')
      .replace(/\/+/g, '/')
      .replace(/\/$/, '') || '/'
  return norm(pathname) === norm(href)
}
