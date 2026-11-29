import { StyleSheet, Text, View } from 'react-native'
import { COLORS, RADIUS, SPACING, TYPOGRAPHY } from '../../theme'

const VARIANTS = {
  default: { bg: COLORS.softSageLight, color: COLORS.charcoalSoft },
  green: { bg: COLORS.successLight, color: COLORS.deepForest },
  terracotta: { bg: COLORS.warningLight, color: COLORS.mutedTerracotta },
}

export default function Chip({
  children,
  variant = 'default',
  style,
  textStyle,
}) {
  const theme = VARIANTS[variant]
  return (
    <View
      style={[
        styles.container,
        { backgroundColor: theme.bg },
        style,
      ]}
    >
      <Text
        style={[
          styles.text,
          { color: theme.color },
          textStyle,
        ]}
      >
        {children}
      </Text>
    </View>
  )
}

const styles = StyleSheet.create({
  container: {
    borderRadius: RADIUS.full,
    paddingHorizontal: SPACING.md,
    paddingVertical: 6,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: COLORS.softSage,
  },
  text: {
    fontFamily: TYPOGRAPHY.fontFamily,
    fontSize: TYPOGRAPHY.size.sm,
    fontWeight: TYPOGRAPHY.weight.medium,
    letterSpacing: 0.2,
  },
})
