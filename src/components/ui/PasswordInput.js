import { useState } from 'react'
import { Pressable, StyleSheet, TextInput, View } from 'react-native'
import { Eye, EyeOff } from 'lucide-react-native'
import { COLORS, RADIUS, SPACING, TYPOGRAPHY } from '../../theme'

// Reusable password/email input. Password fields get an in-field right Eye/EyeOff
// visibility toggle (lucide-react-native). Toggling never clears the value.
export default function PasswordInput({
  value,
  onChangeText,
  placeholder,
  isPassword = true,
  secureTextEntry, // alias; defaults to isPassword
  style,
  ...rest
}) {
  const [revealed, setRevealed] = useState(false)
  const hide = secureTextEntry ?? isPassword

  return (
    <View style={[styles.wrap, style]}>
      <TextInput
        style={styles.input}
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor={COLORS.textMuted}
        secureTextEntry={hide ? !revealed : false}
        autoCapitalize="none"
        autoCorrect={false}
        {...rest}
      />
      {hide ? (
        <Pressable
          onPress={() => setRevealed((r) => !r)}
          style={styles.eye}
          hitSlop={10}
          accessibilityRole="button"
          accessibilityLabel={revealed ? 'Hide password' : 'Show password'}
        >
          {revealed ? <EyeOff size={22} color={COLORS.charcoalSoft} strokeWidth={2} /> : <Eye size={22} color={COLORS.charcoalSoft} strokeWidth={2} />}
        </Pressable>
      ) : null}
    </View>
  )
}

const styles = StyleSheet.create({
  wrap: {
    position: 'relative',
    width: '100%',
    marginBottom: SPACING.md,
  },
  input: {
    width: '100%',
    backgroundColor: COLORS.warmWhite,
    borderWidth: 1,
    borderColor: COLORS.softSage,
    borderRadius: RADIUS.md,
    paddingHorizontal: SPACING.md,
    paddingVertical: 15,
    paddingRight: 48,
    fontFamily: TYPOGRAPHY.fontFamily,
    fontSize: TYPOGRAPHY.size.md,
    color: COLORS.charcoal,
    minHeight: 50,
  },
  eye: {
    position: 'absolute',
    right: 8,
    top: 0,
    bottom: 0,
    width: 44,
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 2,
  },
})
