import { Pressable, StyleSheet, Text, View } from 'react-native'
import { Link, usePathname } from 'expo-router'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { COLORS, SPACING, RADIUS, TYPOGRAPHY } from '../../theme'
import { isActive } from '../../navigation/tabs'

// Proper, persistent bottom tab navigation (mobile-first).
// - rendered once in the role layout, so it stays put across tab changes
// - Lucide icons, ~22px, consistent sizing
// - active = forest green + soft sage indicator; inactive = muted grey-green
// - respects safe-area insets; fixed bottom; doesn't cover content (layout pads)
// - restrained press feedback; no emoji / text icons
export default function BottomTabs({ tabs }) {
  const pathname = usePathname()
  const insets = useSafeAreaInsets()

  return (
    <View style={[styles.bar, { paddingBottom: Math.max(insets.bottom, SPACING.sm) }]}>
      <View style={styles.track}>
        {tabs.map((tab) => {
          const active = isActive(pathname, tab.href)
          const Icon = tab.icon
          return (
            <Link key={tab.name} href={tab.href} style={styles.link} asChild>
              <Pressable
                style={({ pressed }) => [styles.tab, pressed && styles.tabPressed]}
                android_ripple={{ color: COLORS.softSage, borderless: true }}
              >
                <View style={[styles.indicator, active && styles.indicatorActive]}>
                  <Icon
                    size={22}
                    color={active ? COLORS.deepForest : COLORS.charcoalLight}
                    strokeWidth={2}
                  />
                </View>
                <Text style={[styles.label, active && styles.labelActive]} numberOfLines={1}>
                  {tab.label}
                </Text>
              </Pressable>
            </Link>
          )
        })}
      </View>
    </View>
  )
}

const styles = StyleSheet.create({
  bar: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: COLORS.warmWhite,
    borderTopWidth: 1,
    borderTopColor: COLORS.softSage,
    paddingTop: SPACING.sm,
    paddingHorizontal: SPACING.sm,
    ...{
      shadowColor: '#000',
      shadowOffset: { width: 0, height: -3 },
      shadowOpacity: 0.05,
      shadowRadius: 8,
      elevation: 4,
    },
  },
  track: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'stretch',
  },
  link: {
    flex: 1,
    textDecorationLine: 'none',
  },
  tab: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: SPACING.xs,
    minHeight: 48,
  },
  tabPressed: {
    opacity: 0.7,
  },
  indicator: {
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.xs,
    borderRadius: RADIUS.full,
    borderWidth: 1,
    borderColor: 'transparent',
  },
  indicatorActive: {
    backgroundColor: COLORS.successLight,
    borderColor: COLORS.softSage,
  },
  label: {
    fontFamily: TYPOGRAPHY.fontFamily,
    fontSize: TYPOGRAPHY.size.xs,
    fontWeight: TYPOGRAPHY.weight.medium,
    color: COLORS.charcoalLight,
    marginTop: 2,
  },
  labelActive: {
    color: COLORS.deepForest,
    fontWeight: TYPOGRAPHY.weight.semibold,
  },
})
