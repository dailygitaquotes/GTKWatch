import { Ionicons } from '@expo/vector-icons';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors, radius, space } from '../theme';

interface Props {
  title: string;
  subtitle: string;
  /** Shows a "Saved" switch that limits the list to bookmarked items. */
  saved?: { count: number; on: boolean; onToggle: () => void };
}

export function ScreenHeader({ title, subtitle, saved }: Props) {
  const insets = useSafeAreaInsets();
  return (
    <View style={[styles.header, { paddingTop: insets.top + space.md }]}>
      <View style={styles.titles}>
        <Text accessibilityRole="header" style={styles.title}>
          {title}
        </Text>
        <Text style={styles.subtitle}>{subtitle}</Text>
      </View>
      {saved ? (
        <Pressable
          accessibilityRole="switch"
          accessibilityLabel="Show saved only"
          accessibilityState={{ checked: saved.on }}
          hitSlop={6}
          onPress={saved.onToggle}
          style={[styles.saved, saved.on && styles.savedOn]}
        >
          <Ionicons
            name={saved.on ? 'bookmark' : 'bookmark-outline'}
            size={16}
            color={saved.on ? '#FFFFFF' : colors.slate}
          />
          <Text style={[styles.savedText, saved.on && styles.savedTextOn]}>Saved {saved.count}</Text>
        </Pressable>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.md,
    paddingHorizontal: space.lg,
    paddingBottom: space.sm,
    backgroundColor: colors.mist,
  },
  titles: { flex: 1 },
  title: { fontSize: 25, fontWeight: '800', color: colors.slate, letterSpacing: -0.4 },
  subtitle: { fontSize: 14, color: colors.textMuted, marginTop: 1 },
  saved: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    minHeight: 38,
    paddingHorizontal: 12,
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.card,
  },
  savedOn: { backgroundColor: colors.slate, borderColor: colors.slate },
  savedText: { fontSize: 14, fontWeight: '700', color: colors.slate },
  savedTextOn: { color: '#FFFFFF' },
});
