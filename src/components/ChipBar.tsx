import { Ionicons } from '@expo/vector-icons';
import { Pressable, ScrollView, StyleSheet, Text } from 'react-native';
import { useApp } from '../context/AppContext';
import { colors, radius, space } from '../theme';
import { LOCALITIES } from '../types';
import type { LocalityFilter } from '../types';

interface ChipBarProps<T extends string> {
  options: readonly T[];
  value: T;
  onChange: (value: T) => void;
  /** Rounded chips with a pin mark the locality bar; squarer pills are categories. */
  shape?: 'pill' | 'round';
}

export function ChipBar<T extends string>({ options, value, onChange, shape = 'pill' }: ChipBarProps<T>) {
  const round = shape === 'round';
  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      keyboardShouldPersistTaps="handled"
      style={styles.bar}
      contentContainerStyle={styles.content}
    >
      {round ? <Ionicons name="location-outline" size={18} color={colors.textMuted} /> : null}
      {options.map((option) => {
        const selected = option === value;
        return (
          <Pressable
            key={option}
            accessibilityRole="button"
            accessibilityState={{ selected }}
            hitSlop={{ top: 4, bottom: 4 }}
            onPress={() => onChange(option)}
            style={[styles.chip, round ? styles.round : styles.pill, selected && styles.selected]}
          >
            <Text style={[styles.text, selected && styles.textSelected]}>{option}</Text>
          </Pressable>
        );
      })}
    </ScrollView>
  );
}

const LOCALITY_OPTIONS: LocalityFilter[] = ['All', ...LOCALITIES];

export function LocalityBar() {
  const { locality, setLocality } = useApp();
  return <ChipBar options={LOCALITY_OPTIONS} value={locality} onChange={setLocality} shape="round" />;
}

const styles = StyleSheet.create({
  bar: { flexGrow: 0, flexShrink: 0 },
  content: { paddingHorizontal: space.lg, paddingVertical: 5, gap: space.sm, alignItems: 'center' },
  chip: {
    minHeight: 36,
    justifyContent: 'center',
    paddingHorizontal: 14,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.card,
  },
  round: { borderRadius: radius.pill },
  pill: { borderRadius: radius.sm },
  selected: { backgroundColor: colors.slate, borderColor: colors.slate },
  text: { fontSize: 14, fontWeight: '600', color: colors.slate },
  textSelected: { color: '#FFFFFF' },
});
