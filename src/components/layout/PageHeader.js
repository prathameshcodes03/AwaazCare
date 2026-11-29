import { StyleSheet, Text, View } from 'react-native'
import { COLORS, SPACING, TYPOGRAPHY } from '../../theme'
import SignOutButton from './SignOutButton'
import AwaazCareLogo from '../brand/AwaazCareLogo'

export default function PageHeader({
  title,
  subtitle,
  right,
  showSignOut = true,
}) {
  return (
    <View style={styles.header}>
      <View style={styles.left}>
        <View style={styles.brandRow}>
          <AwaazCareLogo variant="icon-only" size={24} style={styles.logo} />
          <Text style={styles.title} numberOfLines={2}>{title}</Text>
        </View>
        {subtitle ? <Text style={styles.subtitle}>{subtitle}</Text> : null}
      </View>
      <View style={styles.right}>
        {right ? right : showSignOut ? <SignOutButton /> : null}
      </View>
    </View>
  )
}

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: SPACING.lg,
    gap: SPACING.md,
  },
  left: {
    flex: 1,
  },
  right: {
    alignItems: 'flex-end',
  },
  brandRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
  },
  logo: {
    marginRight: SPACING.xs,
  },
  title: {
    flex: 1,
    fontFamily: TYPOGRAPHY.fontFamilyDisplay,
    fontSize: TYPOGRAPHY.size.xxl,
    fontWeight: TYPOGRAPHY.weight.bold,
    color: COLORS.charcoal,
  },
  subtitle: {
    fontFamily: TYPOGRAPHY.fontFamily,
    fontSize: TYPOGRAPHY.size.md,
    color: COLORS.textSecondary,
    marginTop: SPACING.xs,
    lineHeight: TYPOGRAPHY.size.md * 1.5,
  },
})
