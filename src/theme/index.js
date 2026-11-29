import { Dimensions } from 'react-native'

export const COLORS = {
  // Approved AwaazCare palette
  deepForest: '#315B4C',
  deepForestHover: '#2A4C3F',
  warmIvory: '#F7F5EF',
  softSage: '#DCE7DC',
  softSageLight: '#E9EFEA',
  mutedTerracotta: '#C58B70',
  mutedTerracottaLight: '#EAD9D2',
  warmWhite: '#FFFFFF',
  charcoal: '#292D2A',
  charcoalSoft: '#5C625A',
  charcoalLight: '#8A9086',

  // Semantic
  background: '#F7F5EF',
  card: '#FFFFFF',
  text: '#292D2A',
  textSecondary: '#5C625A',
  textMuted: '#8A9086',
  border: '#DCE7DC',
  success: '#315B4C',
  successLight: '#E4F0EA',
  warning: '#C58B70',
  warningLight: '#F3E7DE',
  error: '#C58B70',
  overlay: 'rgba(41, 45, 42, 0.45)',
}

export const SPACING = {
  xs: 6,
  sm: 10,
  md: 16,
  lg: 24,
  xl: 32,
  xxl: 48,
}

export const RADIUS = {
  sm: 10,
  md: 16,
  lg: 24,
  xl: 34,
  full: 999,
}

export const TYPOGRAPHY = {
  fontFamily: '-apple-system, BlinkMacSystemFont, "SF Pro Text", "SF Pro Icons", "Helvetica Neue", Helvetica, Arial, sans-serif',
  fontFamilyDisplay:
    '-apple-system, BlinkMacSystemFont, "SF Pro Display", "SF Pro Text", "Helvetica Neue", Helvetica, Arial, sans-serif',
  size: {
    xs: 12,
    sm: 14,
    md: 16,
    lg: 18,
    xl: 22,
    xxl: 28,
    xxxl: 40,
  },
  weight: {
    regular: '400',
    medium: '500',
    semibold: '600',
    bold: '700',
  },
  lineHeight: {
    tight: 1.25,
    normal: 1.5,
    relaxed: 1.7,
  },
}

export const SHADOWS = {
  sm: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.06,
    shadowRadius: 12,
    elevation: 2,
  },
  md: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.08,
    shadowRadius: 16,
    elevation: 4,
  },
  lg: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 16 },
    shadowOpacity: 0.1,
    shadowRadius: 24,
    elevation: 8,
  },
}

export const BREAKPOINT_TABLET = 600
export const BREAKPOINT_DESKTOP = 1024
export const BREAKPOINT_LARGE = 1441

export const isDesktop = () => Dimensions.get('window').width >= BREAKPOINT_DESKTOP

export const ROLES = {
  SENIOR: 'senior',
  FAMILY: 'family',
}

export const LANGUAGES = [
  { code: 'mr', label: 'मराठी', english: 'Marathi' },
  { code: 'hi', label: 'हिन्दी', english: 'Hindi' },
  { code: 'en', label: 'English', english: 'English' },
]

export const LANGUAGE_LABELS = {
  mr: 'मराठी',
  hi: 'हिन्दी',
  en: 'English',
}

export default {
  COLORS,
  SPACING,
  RADIUS,
  TYPOGRAPHY,
  SHADOWS,
  BREAKPOINT_TABLET,
  BREAKPOINT_DESKTOP,
  BREAKPOINT_LARGE,
  isDesktop,
  ROLES,
  LANGUAGES,
  LANGUAGE_LABELS,
}
