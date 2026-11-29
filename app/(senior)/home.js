import { StyleSheet, Text, View } from 'react-native'
import { Link, useRouter } from 'expo-router'
import { useAuth } from '../../src/contexts/AuthContext'
import Screen from '../../src/components/ui/Screen'
import Card from '../../src/components/ui/Card'
import Button from '../../src/components/ui/Button'
import Avatar from '../../src/components/ui/Avatar'
import PageHeader from '../../src/components/layout/PageHeader'
import SignOutButton from '../../src/components/layout/SignOutButton'
import { COLORS, SPACING, RADIUS, TYPOGRAPHY } from '../../src/theme'
import { getNextMedicine } from '../../src/utils/medicine'
import { useResponsive } from '../../src/utils/responsive'

function greetingForNow() {
  const h = new Date().getHours()
  if (h < 12) return 'Good morning'
  if (h < 17) return 'Good afternoon'
  return 'Good evening'
}

function formatNow() {
  const d = new Date()
  const days = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']
  const months = ['January','February','March','April','May','June','July','August','September','October','November','December']
  let h = d.getHours()
  const min = d.getMinutes().toString().padStart(2, '0')
  const ampm = h >= 12 ? 'PM' : 'AM'
  h = h % 12 || 12
  return `${days[d.getDay()]}, ${d.getDate()} ${months[d.getMonth()]} · ${h}:${min} ${ampm}`
}

export default function SeniorHome() {
  const { data } = useAuth()
  const r = useResponsive()
  const router = useRouter()
  const name = data?.seniorProfile?.name?.split(' ')[0] || 'there'
  const lastCheckIn = data?.healthObservations?.[0]
  const nextMedicine = getNextMedicine(data?.medicines || [])

  const navItems = [
    { href: '/(senior)/health-history', label: 'Health History', subtitle: 'Your previous check-ins' },
    { href: '/(senior)/medicines', label: 'Medicines', subtitle: 'Schedule and daily status' },
    { href: '/(senior)/appointments', label: 'Appointments', subtitle: 'Upcoming and past visits' },
    { href: '/(senior)/family', label: 'Family', subtitle: 'Messages and shared updates' },
  ]

  return (
    <Screen>
      <PageHeader
        title={`${greetingForNow()}, ${name}`}
        subtitle="It's a good day to share how you're feeling."
        right={<SignOutButton />}
      />

      <Text style={styles.dateLine}>{formatNow()}</Text>

      {/* ONE prominent primary action */}
      <Card
        padding={SPACING.xl}
        style={styles.hero}
        border={false}
      >
        <Text style={styles.heroEyebrow}>Voice-first check-in</Text>
        <Text style={styles.heroTitle}>Talk to AwaazCare</Text>
        <Text style={styles.heroBody}>
          Speak in Marathi, Hindi or English. We&#39;ll listen, then read back what we
          heard before saving anything.
        </Text>
        <Button
          variant="primary"
          fullWidth
          onPress={() => router.push('/(senior)/talk')}
          style={styles.heroButton}
          textStyle={styles.heroButtonText}
        >
          Talk to AwaazCare
        </Button>
      </Card>

      {lastCheckIn ? (
        <Card padding={SPACING.md} style={styles.lastCheckIn}>
          <Text style={styles.lastCheckInLabel}>Last health update</Text>
          <Text style={styles.lastCheckInText} numberOfLines={1}>
            {lastCheckIn.summary}
          </Text>
        </Card>
      ) : null}

      {nextMedicine ? (
        <Card padding={SPACING.md} style={styles.reminderCard} border={false}>
          <View style={styles.reminderLeft}>
            <View style={styles.reminderDot} />
          </View>
          <View style={styles.reminderBody}>
            <Text style={styles.reminderLabel}>Next medicine · {nextMedicine.when}</Text>
            <Text style={styles.reminderText}>
              {nextMedicine.medicine} • {nextMedicine.dosage} • {nextMedicine.timing}
            </Text>
          </View>
        </Card>
      ) : null}

      {/* Separate emergency assistance */}
      <Button
        variant="danger"
        fullWidth
        onPress={() => router.push('/(senior)/emergency')}
        style={styles.emergencyButton}
        textStyle={styles.emergencyText}
      >
        Emergency Assistance
      </Button>

      {/* Simple navigation to other sections */}
      <Text style={styles.sectionTitle}>Your AwaazCare</Text>
      <View style={styles.navGrid}>
        {navItems.map((item) => (
          <Link key={item.href} href={item.href} style={styles.navLink}>
            <Card padding={SPACING.md} style={[styles.navCard, { flexBasis: r.cardBasis, flexGrow: 1 }]}>
              <Text style={styles.navCardLabel}>{item.label}</Text>
              <Text style={styles.navCardSubtitle} numberOfLines={2}>
                {item.subtitle}
              </Text>
            </Card>
          </Link>
        ))}
      </View>

      <View style={styles.familyPeek}>
        <Avatar name="Family" size={36} color={COLORS.deepForest} />
        <View style={styles.familyPeekBody}>
          <Text style={styles.familyPeekTitle}>You&#39;re connected with your family</Text>
          <Text style={styles.familyPeekText}>Shared updates stay between authorised members.</Text>
        </View>
      </View>
    </Screen>
  )
}

const styles = StyleSheet.create({
  dateLine: {
    fontFamily: TYPOGRAPHY.fontFamily,
    fontSize: TYPOGRAPHY.size.sm,
    color: COLORS.textMuted,
    marginTop: -SPACING.md,
    marginBottom: SPACING.md,
  },
  reminderCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.md,
    backgroundColor: COLORS.softSageLight,
    marginBottom: SPACING.md,
    borderWidth: 1,
    borderColor: COLORS.softSage,
  },
  reminderLeft: {
    paddingHorizontal: SPACING.xs,
  },
  reminderDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: COLORS.mutedTerracotta,
  },
  reminderBody: {
    flex: 1,
  },
  reminderLabel: {
    fontFamily: TYPOGRAPHY.fontFamily,
    fontSize: TYPOGRAPHY.size.sm,
    fontWeight: TYPOGRAPHY.weight.semibold,
    color: COLORS.deepForest,
    marginBottom: 2,
  },
  reminderText: {
    fontFamily: TYPOGRAPHY.fontFamily,
    fontSize: TYPOGRAPHY.size.md,
    color: COLORS.charcoal,
  },
  hero: {
    backgroundColor: COLORS.deepForest,
    borderRadius: RADIUS.xl,
    marginBottom: SPACING.lg,
  },
  heroEyebrow: {
    fontFamily: TYPOGRAPHY.fontFamily,
    fontSize: TYPOGRAPHY.size.sm,
    fontWeight: TYPOGRAPHY.weight.semibold,
    color: 'rgba(255,255,255,0.75)',
    letterSpacing: 0.5,
    marginBottom: SPACING.xs,
  },
  heroTitle: {
    fontFamily: TYPOGRAPHY.fontFamilyDisplay,
    fontSize: TYPOGRAPHY.size.xxxl,
    fontWeight: TYPOGRAPHY.weight.bold,
    color: COLORS.warmWhite,
    marginBottom: SPACING.sm,
    lineHeight: TYPOGRAPHY.size.xxxl * 1.2,
  },
  heroBody: {
    fontFamily: TYPOGRAPHY.fontFamily,
    fontSize: TYPOGRAPHY.size.md,
    color: 'rgba(255,255,255,0.85)',
    lineHeight: TYPOGRAPHY.size.md * 1.55,
    marginBottom: SPACING.lg,
  },
  heroButton: {
    backgroundColor: COLORS.warmWhite,
    borderWidth: 0,
    minHeight: 60,
  },
  heroButtonText: {
    color: COLORS.deepForest,
    fontSize: TYPOGRAPHY.size.lg,
  },
  lastCheckIn: {
    marginBottom: SPACING.md,
    backgroundColor: COLORS.softSageLight,
  },
  lastCheckInLabel: {
    fontFamily: TYPOGRAPHY.fontFamily,
    fontSize: TYPOGRAPHY.size.sm,
    fontWeight: TYPOGRAPHY.weight.semibold,
    color: COLORS.deepForest,
    marginBottom: SPACING.xs,
  },
  lastCheckInText: {
    fontFamily: TYPOGRAPHY.fontFamily,
    fontSize: TYPOGRAPHY.size.md,
    color: COLORS.charcoal,
  },
  emergencyButton: {
    minHeight: 64,
    marginBottom: SPACING.xl,
  },
  emergencyText: {
    fontSize: TYPOGRAPHY.size.lg,
  },
  sectionTitle: {
    fontFamily: TYPOGRAPHY.fontFamily,
    fontSize: TYPOGRAPHY.size.lg,
    fontWeight: TYPOGRAPHY.weight.bold,
    color: COLORS.charcoal,
    marginBottom: SPACING.md,
  },
  navGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: SPACING.md,
    marginBottom: SPACING.xl,
  },
  navLink: {
    flexGrow: 1,
    textDecorationLine: 'none',
  },
  navCard: {
    minHeight: 96,
    justifyContent: 'flex-end',
  },
  navCardLabel: {
    fontFamily: TYPOGRAPHY.fontFamily,
    fontSize: TYPOGRAPHY.size.md,
    fontWeight: TYPOGRAPHY.weight.bold,
    color: COLORS.charcoal,
    marginBottom: SPACING.xs,
  },
  navCardSubtitle: {
    fontFamily: TYPOGRAPHY.fontFamily,
    fontSize: TYPOGRAPHY.size.sm,
    color: COLORS.textSecondary,
  },
  familyPeek: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.md,
    backgroundColor: COLORS.softSageLight,
    borderRadius: RADIUS.md,
    padding: SPACING.md,
  },
  familyPeekBody: {
    flex: 1,
  },
  familyPeekTitle: {
    fontFamily: TYPOGRAPHY.fontFamily,
    fontSize: TYPOGRAPHY.size.md,
    fontWeight: TYPOGRAPHY.weight.semibold,
    color: COLORS.charcoal,
    marginBottom: 2,
  },
  familyPeekText: {
    fontFamily: TYPOGRAPHY.fontFamily,
    fontSize: TYPOGRAPHY.size.sm,
    color: COLORS.textSecondary,
  },
})
