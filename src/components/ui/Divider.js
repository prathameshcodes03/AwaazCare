import { StyleSheet, View } from 'react-native'
import { COLORS, SPACING } from '../../theme'

export default function Divider({
  style,
  marginVertical = SPACING.md,
  color = COLORS.softSage,
}) {
  return (
    <View style={[styles.base, { marginVertical, backgroundColor: color }, style]} />
  )
}

const styles = StyleSheet.create({
  base: {
    height: 1,
    width: '100%',
  },
})
