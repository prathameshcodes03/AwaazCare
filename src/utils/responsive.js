import { useWindowDimensions } from 'react-native'

// Responsive breakpoints (px). Mobile-first.
export const BREAKPOINTS = {
  tablet: 600, // small mobile <600; tablet 600–1023; desktop >=1024
  desktop: 1024,
  large: 1441,
}

export function getBreakpoint(width) {
  if (width < BREAKPOINTS.tablet) return 'mobile'
  if (width < BREAKPOINTS.desktop) return 'tablet'
  if (width < BREAKPOINTS.large) return 'desktop'
  return 'large'
}

// React hook wrapping useWindowDimensions with convenient flags.
export function useResponsive() {
  const { width, height } = useWindowDimensions()
  const breakpoint = getBreakpoint(width)
  const isMobile = breakpoint === 'mobile'
  const isTablet = breakpoint === 'tablet'
  const isDesktop = breakpoint === 'desktop' || breakpoint === 'large'
  const isLarge = breakpoint === 'large'
  const showSidebar = width >= BREAKPOINTS.desktop

  return {
    width,
    height,
    breakpoint,
    isMobile,
    isTablet,
    isDesktop,
    isLarge,
    showSidebar,
    // 1 column on mobile, 2 on tablet+ for card grids
    cardColumns: isMobile ? 1 : 2,
    // comfortable horizontal padding
    padding: isMobile ? 16 : isTablet ? 24 : 32,
    // centered content max width
    maxContentWidth: isTablet ? 760 : 1040,
    // grid column basis for 1-up mobile / 2-up tablet
    cardBasis: isMobile ? '100%' : '47%',
  }
}
