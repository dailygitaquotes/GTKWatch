import { Ionicons } from '@expo/vector-icons';
import type { ComponentProps } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { colors, radius } from '../theme';

export type IconName = ComponentProps<typeof Ionicons>['name'];

const TONES = {
  gold: { bg: colors.goldTint, fg: colors.goldText, icon: colors.gold },
  emerald: { bg: colors.emeraldTint, fg: colors.emeraldText, icon: colors.emerald },
  red: { bg: colors.redTint, fg: colors.redText, icon: colors.redText },
  alert: { bg: colors.red, fg: '#FFFFFF', icon: '#FFFFFF' },
  blue: { bg: colors.blueTint, fg: colors.blueText, icon: colors.blueText },
  slate: { bg: colors.slateTint, fg: colors.slate, icon: colors.slate },
  sample: { bg: '#475569', fg: '#FFFFFF', icon: '#FFFFFF' },
} as const;
export type Tone = keyof typeof TONES;

interface BadgeProps {
  label: string;
  tone?: Tone;
  icon?: IconName;
  /** Set when the badge sits on its own line, so it doesn't stretch. */
  alone?: boolean;
}

export function Badge({ label, tone = 'slate', icon, alone }: BadgeProps) {
  const t = TONES[tone];
  return (
    <View style={[styles.badge, alone && styles.alone, { backgroundColor: t.bg }]}>
      {icon ? <Ionicons name={icon} size={13} color={t.icon} /> : null}
      <Text style={[styles.text, { color: t.fg }]}>{label}</Text>
    </View>
  );
}

/** Marks a made-up listing, so nobody takes it for a real one. */
export function SampleBadge({ show }: { show?: boolean }) {
  return show ? <Badge label="Sample" tone="sample" /> : null;
}

const styles = StyleSheet.create({
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    borderRadius: radius.pill,
    paddingHorizontal: 8,
    paddingVertical: 3,
  },
  alone: { alignSelf: 'flex-start' },
  text: { fontSize: 12, fontWeight: '700' },
});
