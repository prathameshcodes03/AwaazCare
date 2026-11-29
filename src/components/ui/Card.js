import { StyleSheet, View } from 'react-native'
import { COLORS, RADIUS, SHADOWS } from '../../theme'

export default function Card({ children, style, padding = 20, border = true }) {
  return (
    <View
      style={[
        styles.base,
        padding ? { padding } : null,
        border ? styles.border : null,
        style,
      ]}
    >
      {children}
    </View>
  )
}

const styles = StyleSheet.create({
  base: {
    backgroundColor: COLORS.warmWhite,
    borderRadius: RADIUS.lg,
  },
  border: {
    borderWidth: 1,
    borderColor: COLORS.softSage,
    ...SHADOWS.sm,
  },
})
