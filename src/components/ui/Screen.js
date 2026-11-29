import { ScrollView, StyleSheet, View } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import { COLORS } from '../../theme'
import { useResponsive } from '../../utils/responsive'

export default function Screen({
  children,
  style,
  padding,
  scroll = true,
  contentStyle,
  safeAreaEdges = ['top', 'left', 'right'],
  bottomPad = 100,
  maxContentWidth,
  centerContent = false,
}) {
  const r = useResponsive()
  const pad = padding != null ? padding : r.padding

  const content = (
    <View
      style={[
        styles.inner,
        { padding: pad },
        centerContent && { width: '100%', maxWidth: maxContentWidth || r.maxContentWidth, alignSelf: 'center' },
        style,
      ]}
    >
      {children}
    </View>
  )

  return (
    <SafeAreaView style={styles.safe} edges={safeAreaEdges}>
      {scroll ? (
        <ScrollView
          style={styles.scroll}
          contentContainerStyle={[{ paddingBottom: bottomPad }, contentStyle]}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          {content}
        </ScrollView>
      ) : (
        content
      )}
    </SafeAreaView>
  )
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: COLORS.warmIvory },
  scroll: { flex: 1 },
  inner: { flex: 1 },
})
