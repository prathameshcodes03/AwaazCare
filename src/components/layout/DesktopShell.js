import { StyleSheet, Text, View, useWindowDimensions } from 'react-native'
import { Link, usePathname } from 'expo-router'
import AwaazCareLogo from '../brand/AwaazCareLogo'
import SignOutButton from './SignOutButton'
import { COLORS, SPACING, RADIUS, TYPOGRAPHY, BREAKPOINT_DESKTOP } from '../../theme'
import { SENIOR_TABS, FAMILY_TABS, isActive } from '../../navigation/tabs'

function NavItem({ href, label, active, icon }) {
  const Icon = icon
  return (
    <Link href={href} style={styles.link}>
      <View style={[styles.item, active && styles.itemActive]} collapsable={false}>
        {Icon ? (
          <View style={styles.iconWrap}>
            <Icon size={22} color={active ? COLORS.deepForest : COLORS.charcoalLight} strokeWidth={2} />
          </View>
        ) : null}
        <Text style={[styles.itemText, active && styles.itemTextActive]}>{label}</Text>
      </View>
    </Link>
  )
}

export default function DesktopShell({ children, role, onSignOut }) {
  const { width } = useWindowDimensions()
  const pathname = usePathname()
  const items = role === 'senior' ? SENIOR_TABS : FAMILY_TABS

  if (width < BREAKPOINT_DESKTOP) {
    return <>{children}</>
  }

  return (
    <View style={styles.desktop}>
      <View style={styles.sidebar}>
        <View style={styles.brand}>
          <AwaazCareLogo variant="icon-with-wordmark" size={30} style={styles.brandLogo} />
          <Text style={styles.brandRole}>{role === 'senior' ? 'Senior Citizen' : 'Family • Monitoring'}</Text>
        </View>
        <View style={styles.navList}>
          {items.map((item) => (
            <NavItem key={item.name} href={item.href} label={item.label} icon={item.icon} active={isActive(pathname, item.href)} />
          ))}
        </View>
        <View style={styles.spacer} />
        {onSignOut ? (
          <View style={styles.signout}>
            <SignOutButton variant="pill" />
          </View>
        ) : null}
      </View>
      <View style={styles.main}>
        <View style={styles.contentCard}>{children}</View>
      </View>
    </View>
  )
}

const styles = StyleSheet.create({
  desktop: { flexDirection: 'row', height: '100%', backgroundColor: COLORS.warmIvory },
  sidebar: { width: 300, backgroundColor: COLORS.warmWhite, borderRightWidth: 1, borderRightColor: COLORS.softSage, display: 'flex', flexDirection: 'column' },
  brand: { padding: SPACING.lg, paddingBottom: SPACING.xl },
  brandLogo: { marginBottom: SPACING.sm },
  brandRole: { fontFamily: TYPOGRAPHY.fontFamily, fontSize: TYPOGRAPHY.size.sm, color: COLORS.textSecondary, marginTop: 2 },
  navList: { paddingTop: SPACING.sm },
  link: { textDecorationLine: 'none' },
  item: { paddingVertical: 12, paddingHorizontal: 20, borderRadius: RADIUS.md, marginHorizontal: 12, marginBottom: 6, alignItems: 'center', flexDirection: 'row', gap: SPACING.sm },
  itemActive: { backgroundColor: COLORS.successLight },
  iconWrap: { width: 24, alignItems: 'center' },
  itemText: { fontFamily: TYPOGRAPHY.fontFamily, fontSize: TYPOGRAPHY.size.md, color: COLORS.textSecondary },
  itemTextActive: { color: COLORS.deepForest, fontWeight: TYPOGRAPHY.weight.semibold },
  spacer: { flex: 1 },
  signout: { padding: SPACING.lg },
  main: { flex: 1, backgroundColor: COLORS.warmIvory, padding: SPACING.xl },
  contentCard: { maxWidth: 520, marginLeft: 'auto', marginRight: 'auto', backgroundColor: COLORS.warmWhite, borderRadius: RADIUS.xl, borderWidth: 1, borderColor: COLORS.softSage, padding: SPACING.xl, minHeight: '100%', ...{ shadowColor: '#000', shadowOffset: { width: 0, height: 8 }, shadowOpacity: 0.06, shadowRadius: 24, elevation: 4 } },
})
