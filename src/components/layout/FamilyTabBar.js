import { useWindowDimensions } from 'react-native'
import BottomTabs from './BottomTabs'
import { FAMILY_TABS } from '../../navigation/tabs'
import { BREAKPOINT_DESKTOP } from '../../theme'

export default function FamilyTabBar() {
  const { width } = useWindowDimensions()
  if (width >= BREAKPOINT_DESKTOP) return null
  return <BottomTabs tabs={FAMILY_TABS} />
}
