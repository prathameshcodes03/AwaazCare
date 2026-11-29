import { StyleSheet, Text, View } from 'react-native'
import { HeartPulse } from 'lucide-react-native'
import { COLORS, TYPOGRAPHY } from '../../theme'

// Reusable AwaazCare brand mark.
//
// Visual concept: a heart combined with a voice/heart-rate waveform
// (Lucide `HeartPulse`), representing healthcare, communication and family
// connection. A single mark used consistently across the whole product.
//
// Variants:
//   - variant="icon-with-wordmark"  -> symbol + "AwaazCare" wordmark (default)
//   - variant="icon-only"           -> symbol only
//
// Backgrounds:
//   - on light (warm ivory / white):  color defaults to Forest Green #315B4C
//   - on dark (forest green):         pass tone="on-dark" (or color={COLORS.warmWhite})
//
// `size` scales the icon; wordmark sizing/spacing stay proportional.
export default function AwaazCareLogo({
  variant = 'icon-with-wordmark',
  size = 32,
  color,
  wordmarkColor,
  tone = 'on-light',
  style,
  testID,
}) {
  const onDark = tone === 'on-dark'
  const iconColor = color || (onDark ? COLORS.warmWhite : COLORS.deepForest)
  const wmColor = wordmarkColor || (onDark ? COLORS.warmWhite : COLORS.charcoal)
  const showWordmark = variant !== 'icon-only'

  return (
    <View style={[styles.row, style]} testID={testID} accessibilityRole="image" accessibilityLabel="AwaazCare">
      <View style={styles.mark}>
        <HeartPulse size={size} color={iconColor} strokeWidth={2} />
      </View>
      {showWordmark ? (
        <Text
          style={[
            styles.wordmark,
            {
              fontSize: Math.round(size * 0.62),
              color: wmColor,
              marginLeft: Math.round(size * 0.3),
            },
          ]}
          numberOfLines={1}
        >
          AwaazCare
        </Text>
      ) : null}
    </View>
  )
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  mark: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  wordmark: {
    fontFamily: TYPOGRAPHY.fontFamilyDisplay,
    fontWeight: TYPOGRAPHY.weight.bold,
    letterSpacing: -0.3,
  },
})
