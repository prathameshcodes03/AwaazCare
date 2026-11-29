import { Pressable, StyleSheet, Text, View } from 'react-native'
import { COLORS, SPACING, RADIUS, TYPOGRAPHY } from '../../theme'

export default function ListItem({
  children,
  leading,
  trailing,
  onPress,
  disabled,
  style,
  borderBottom = true,
  padding = SPACING.md,
}) {
  return (
    <Pressable
      disabled={disabled}
      onPress={onPress}
      style={[
        styles.container,
        { paddingVertical: padding / 2, paddingHorizontal: padding },
        style,
      ]}
      android_ripple={{
        color: COLORS.softSage,
        borderless: true,
      }}
    >
      <View style={styles.row} collapsable={false}>
        {leading ? <View style={styles.leading}>{leading}</View> : null}
        <View style={styles.body}>{children}</View>
        {trailing ? <View style={styles.trailing}>{trailing}</View> : null}
      </View>
      {borderBottom ? <View style={styles.separator} /> : null}
    </Pressable>
  )
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: COLORS.warmWhite,
    borderRadius: RADIUS.md,
    borderWidth: 1,
    borderColor: COLORS.softSage,
    marginBottom: SPACING.xs,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.md,
  },
  leading: {
    width: 40,
    alignItems: 'center',
  },
  body: {
    flex: 1,
  },
  trailing: {
    alignItems: 'flex-end',
  },
  separator: {
    height: 1,
    backgroundColor: COLORS.softSage,
    marginLeft: 40,
  },
  title: {
    fontFamily: TYPOGRAPHY.fontFamily,
    fontSize: TYPOGRAPHY.size.md,
    fontWeight: TYPOGRAPHY.weight.semibold,
    color: COLORS.charcoal,
  },
  subtitle: {
    fontFamily: TYPOGRAPHY.fontFamily,
    fontSize: TYPOGRAPHY.size.sm,
    color: COLORS.textSecondary,
  },
})

export function ListItemTitle({ children, style }) {
  return <Text style={[styles.title, style]}>{children}</Text>
}

export function ListItemSubtitle({ children, style }) {
  return <Text style={[styles.subtitle, style]}>{children}</Text>
}
