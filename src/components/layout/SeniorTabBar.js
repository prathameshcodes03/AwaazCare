import { useWindowDimensions } from 'react-native'
import BottomTabs from './BottomTabs'
import { SENIOR_TABS } from '../../navigation/tabs'
import { BREAKPOINT_DESKTOP } from '../../theme'

export default function SeniorTabBar() {
  const { width } = useWindowDimensions()
  if (width >= BREAKPOINT_DESKTOP) return null
  return <BottomTabs tabs={SENIOR_TABS} />
}
