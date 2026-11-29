import { useEffect, useState } from 'react'
import { Pressable, StyleSheet, Text, View } from 'react-native'
import { COLORS, SPACING, RADIUS, TYPOGRAPHY } from '../../theme'

const VARIANTS = {
  primary: {
    bg: COLORS.deepForest,
    bgPressed: COLORS.deepForestHover,
    color: COLORS.warmWhite,
  },
  secondary: {
    bg: COLORS.warmWhite,
    bgPressed: COLORS.softSageLight,
    color: COLORS.deepForest,
    border: COLORS.softSage,
  },
  outline: {
    bg: 'transparent',
    bgPressed: COLORS.softSageLight,
    color: COLORS.deepForest,
    border: COLORS.deepForest,
  },
  danger: {
    bg: COLORS.mutedTerracotta,
    bgPressed: '#B37A62',
    color: COLORS.warmWhite,
  },
  ghost: {
    bg: 'transparent',
    bgPressed: COLORS.softSageLight,
    color: COLORS.charcoalSoft,
  },
}

export default function Button({
  children,
  variant = 'primary',
  disabled = false,
  loading = false,
  fullWidth = false,
  onPress,
  style,
  textStyle,
}) {
  const theme = VARIANTS[variant] || VARIANTS.primary
  const [pulse, setPulse] = useState(0)

  useEffect(() => {
    if (!loading) return
    const id = setInterval(() => setPulse((p) => (p + 1) % 3), 320)
    return () => clearInterval(id)
  }, [loading])

  return (
    <Pressable
      accessibilityRole="button"
      disabled={disabled || loading}
      onPress={onPress}
      style={[
        styles.container,
        fullWidth && styles.fullWidth,
        {
          backgroundColor: disabled
            ? COLORS.charcoalLight
            : theme.bg,
          borderColor: theme.border,
          borderWidth: theme.border ? 1 : 0,
          borderRadius: RADIUS.md,
          minHeight: 56,
        },
        style,
      ]}
      android_ripple={{
        color: COLORS.warmWhite,
        borderless: true,
      }}
    >
      <View style={styles.inner}>
        {loading ? (
          <View style={styles.spinner}>
            {[0, 1, 2].map((i) => (
              <View
                key={i}
                style={[
                  styles.dot,
                  { backgroundColor: theme.color },
                  pulse === i && styles.dotActive,
                ]}
              />
            ))}
          </View>
        ) : null}
        <Text
          style={[
            styles.label,
            disabled
              ? { color: COLORS.charcoalLight }
              : { color: theme.color },
            textStyle,
          ]}
        >
          {children}
        </Text>
      </View>
    </Pressable>
  )
}

const styles = StyleSheet.create({
  container: {
    borderStyle: 'solid',
    alignItems: 'center',
    justifyContent: 'center',
  },
  fullWidth: {
    width: '100%',
  },
  inner: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: SPACING.sm,
  },
  label: {
    fontFamily: TYPOGRAPHY.fontFamily,
    fontSize: TYPOGRAPHY.size.md,
    fontWeight: TYPOGRAPHY.weight.semibold,
    letterSpacing: 0.2,
  },
  spinner: {
    flexDirection: 'row',
    gap: 5,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    opacity: 0.4,
  },
  dotActive: {
    opacity: 1,
  },
})
