import { Ionicons } from '@expo/vector-icons';
import { Pressable, StyleSheet, Text } from 'react-native';
import { colors, radius } from '../theme';

export function ToggleChip({ label, on, onToggle }: { label: string; on: boolean; onToggle: () => void }) {
  return (
    <Pressable
      accessibilityRole="switch"
      accessibilityLabel={label}
      accessibilityState={{ checked: on }}
      hitSlop={6}
      onPress={onToggle}
      style={[styles.chip, on && styles.on]}
    >
      <Ionicons name={on ? 'checkbox' : 'square-outline'} size={17} color={on ? colors.slate : colors.textMuted} />
      <Text style={styles.text}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    minHeight: 34,
    paddingHorizontal: 9,
    borderRadius: radius.sm,
  },
  on: { backgroundColor: '#DDE4EC' },
  text: { fontSize: 13, fontWeight: '600', color: colors.slate },
});
