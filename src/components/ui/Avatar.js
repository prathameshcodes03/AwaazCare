import { StyleSheet, View, Text } from 'react-native'
import { COLORS, TYPOGRAPHY } from '../../theme'

export default function Avatar({ name, size = 40, color, style, textStyle }) {
  const initials = name
    .split(' ')
    .map((n) => n[0])
    .join('')
    .toUpperCase()
    .slice(0, 2)

  return (
    <View
      style={[
        styles.container,
        {
          width: size,
          height: size,
          borderRadius: size / 2,
          backgroundColor: color || COLORS.softSage,
        },
        style,
      ]}
    >
      <Text
        style={[
          styles.text,
          {
            fontSize: size * 0.4,
            color: COLORS.warmWhite,
            fontWeight: TYPOGRAPHY.weight.bold,
          },
          textStyle,
        ]}
      >
        {initials}
      </Text>
    </View>
  )
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: COLORS.warmWhite,
    ...{
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.08,
      shadowRadius: 6,
      elevation: 2,
    },
  },
  text: {
    textAlign: 'center',
    lineHeight: 40,
  },
})
