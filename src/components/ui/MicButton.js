import { useEffect, useState } from 'react'
import { Animated, StyleSheet, Text, TouchableWithoutFeedback, View } from 'react-native'
import { COLORS, RADIUS, SPACING, TYPOGRAPHY } from '../../theme'

export default function MicButton({ state = 'idle', onPress, size = 96 }) {
  // Animated value is component state (not a ref) so we can derive interpolations safely.
  const [pulseAnim] = useState(() => new Animated.Value(0))

  useEffect(() => {
    const animation = Animated.loop(
      Animated.timing(pulseAnim, {
        toValue: 1,
        duration: 1400,
        useNativeDriver: false,
      })
    )
    animation.start()
    return () => animation.stop()
  }, [pulseAnim])

  const isListening = state === 'listening'
  const ringScale = pulseAnim.interpolate({ inputRange: [0, 1], outputRange: [1, 1.45] })
  const ringOpacity = pulseAnim.interpolate({ inputRange: [0, 1], outputRange: [1, 0] })

  const micColor = state === 'listening' ? COLORS.mutedTerracotta : COLORS.deepForest
  const label = state === 'listening' ? 'Listening…' : 'Talk to AwaazCare'

  return (
    <View style={styles.wrapper}>
      <TouchableWithoutFeedback
        onPress={onPress}
        disabled={state === 'processing'}
        accessibilityRole="button"
        accessibilityLabel={label}
      >
        <View style={[styles.container, { width: size, height: size }]}>
          {isListening ? (
            <Animated.View
              style={[styles.pulseRing, { transform: [{ scale: ringScale }], opacity: ringOpacity }]}
            />
          ) : null}
          <View style={[styles.micBase, { backgroundColor: micColor }]}>
            <View style={styles.micGrille}>
              <View style={styles.micLine} />
              <View style={styles.micLine} />
              <View style={styles.micLine} />
            </View>
          </View>
          {state === 'processing' ? <View style={styles.processingDot} /> : null}
        </View>
      </TouchableWithoutFeedback>
      <Text
        style={[
          styles.label,
          { color: state === 'processing' ? COLORS.textMuted : state === 'listening' ? COLORS.mutedTerracotta : COLORS.charcoalSoft },
        ]}
      >
        {label}
      </Text>
    </View>
  )
}

const styles = StyleSheet.create({
  wrapper: { alignItems: 'center' },
  container: {
    borderRadius: RADIUS.full,
    backgroundColor: COLORS.warmWhite,
    borderWidth: 1,
    borderColor: COLORS.softSage,
    alignItems: 'center',
    justifyContent: 'center',
    ...{ shadowColor: '#000', shadowOffset: { width: 0, height: 10 }, shadowOpacity: 0.1, shadowRadius: 20, elevation: 8 },
  },
  pulseRing: {
    position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, borderRadius: RADIUS.full, borderWidth: 2, borderColor: COLORS.mutedTerracotta,
    ...{ shadowColor: COLORS.mutedTerracotta, shadowOffset: { width: 0, height: 0 }, shadowOpacity: 0.5, shadowRadius: 12 },
  },
  micBase: { width: 34, height: 40, borderRadius: 17, alignItems: 'center', justifyContent: 'flex-start', paddingTop: 8 },
  micGrille: { width: 18, height: 14 },
  micLine: { width: '100%', height: 1.5, backgroundColor: 'rgba(255,255,255,0.55)', marginBottom: 3, borderRadius: 2 },
  processingDot: { position: 'absolute', top: 6, right: 6, width: 14, height: 14, borderRadius: 7, backgroundColor: COLORS.mutedTerracotta, borderWidth: 2, borderColor: COLORS.warmWhite },
  label: { marginTop: SPACING.sm, fontFamily: TYPOGRAPHY.fontFamily, fontSize: TYPOGRAPHY.size.md, fontWeight: TYPOGRAPHY.weight.semibold },
})
