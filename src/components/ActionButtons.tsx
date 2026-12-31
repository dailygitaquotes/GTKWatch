import { Ionicons } from '@expo/vector-icons';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { colors, radius } from '../theme';
import { callNumber, openWhatsApp } from '../utils/actions';
import type { IconName } from './Badge';

interface Props {
  icon: IconName;
  label: string;
  onPress: () => void;
  /** 'whatsapp' is solid emerald, 'plain' is outlined. */
  variant?: 'whatsapp' | 'plain';
  /** Square button that shows only the icon. The label is still read aloud. */
  iconOnly?: boolean;
  accessibilityLabel?: string;
}

export function ActionButton({ icon, label, onPress, variant = 'plain', iconOnly, accessibilityLabel }: Props) {
  const fg = variant === 'whatsapp' ? '#FFFFFF' : colors.slate;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel ?? label}
      hitSlop={{ top: 3, bottom: 3 }}
      onPress={onPress}
      style={({ pressed }) => [
        styles.button,
        variant === 'whatsapp' ? styles.whatsapp : styles.plain,
        iconOnly ? styles.square : styles.grow,
        pressed && styles.pressed,
      ]}
    >
      <Ionicons name={icon} size={17} color={fg} />
      {iconOnly ? null : (
        <Text numberOfLines={1} style={[styles.label, { color: fg }]}>
          {label}
        </Text>
      )}
    </Pressable>
  );
}

/** The Call + WhatsApp pair used on most cards. */
export function CallWhatsAppRow({ name, phone, message }: { name: string; phone: string; message: string }) {
  return (
    <View style={styles.row}>
      <ActionButton
        icon="call-outline"
        label="Call"
        accessibilityLabel={`Call ${name}`}
        onPress={() => callNumber(phone)}
      />
      <ActionButton
        icon="logo-whatsapp"
        label="WhatsApp"
        variant="whatsapp"
        accessibilityLabel={`WhatsApp ${name}`}
        onPress={() => openWhatsApp(phone, message)}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', gap: 8, marginTop: 10 },
  button: {
    minHeight: 40,
    borderRadius: radius.sm,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 7,
    paddingHorizontal: 10,
  },
  grow: { flex: 1 },
  square: { width: 46 },
  whatsapp: { backgroundColor: colors.emerald },
  plain: { backgroundColor: colors.card, borderWidth: 1, borderColor: '#CBD5E1' },
  pressed: { opacity: 0.7 },
  label: { fontSize: 14, fontWeight: '700', flexShrink: 1 },
});
