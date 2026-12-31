import { Ionicons } from '@expo/vector-icons';
import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { helplines, localPages } from '../data';
import { colors, radius, space } from '../theme';
import { callNumber, openInBrowser } from '../utils/actions';
import type { IconName } from './Badge';
import { Card } from './Card';

export function HelplineCard() {
  return (
    <QuickListCard
      title="Emergency numbers"
      icon="call"
      iconColor={colors.red}
      rows={helplines.map((h) => ({
        label: h.label,
        value: h.phone.replace(/^(03592)/, '$1 '),
        hint: `Call ${h.label}, ${h.phone}`,
        onPress: () => callNumber(h.phone),
      }))}
    />
  );
}

/** Links only. The app never copies posts or articles from these pages. */
export function LocalPagesCard() {
  return (
    <QuickListCard
      title="Local pages"
      icon="newspaper"
      iconColor={colors.slate}
      rows={localPages.map((p) => ({
        label: p.label,
        hint: `Open ${p.label} in your browser`,
        onPress: () => openInBrowser(p.url),
      }))}
    />
  );
}

interface Row {
  label: string;
  /** Shown on the right. Without it the row shows an "opens a page" icon. */
  value?: string;
  hint: string;
  onPress: () => void;
}

/** Closed by default to save space. Tap the title to see the rows. */
function QuickListCard({ title, icon, iconColor, rows }: { title: string; icon: IconName; iconColor: string; rows: Row[] }) {
  const [open, setOpen] = useState(false);
  return (
    <Card style={styles.card}>
      <Pressable
        accessibilityRole="button"
        accessibilityState={{ expanded: open }}
        onPress={() => setOpen((v) => !v)}
        style={styles.head}
      >
        <Ionicons name={icon} size={17} color={iconColor} />
        <Text style={styles.title}>{title}</Text>
        <Ionicons name={open ? 'chevron-up' : 'chevron-down'} size={18} color={colors.textMuted} />
      </Pressable>
      {open ? (
        <View style={styles.list}>
          {rows.map((row) => (
            <Pressable
              key={row.label}
              accessibilityRole="button"
              accessibilityLabel={row.hint}
              onPress={row.onPress}
              style={({ pressed }) => [styles.row, pressed && styles.pressed]}
            >
              <Text style={styles.label}>{row.label}</Text>
              {row.value ? (
                <Text style={styles.value}>{row.value}</Text>
              ) : (
                <Ionicons name="open-outline" size={17} color={colors.textMuted} />
              )}
            </Pressable>
          ))}
        </View>
      ) : null}
    </Card>
  );
}

const styles = StyleSheet.create({
  card: { padding: 0 },
  head: { flexDirection: 'row', alignItems: 'center', gap: 9, minHeight: 46, paddingHorizontal: space.md },
  title: { flex: 1, fontSize: 15, fontWeight: '700', color: colors.slate },
  list: { paddingHorizontal: space.md, paddingBottom: space.sm },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    minHeight: 44,
    borderTopWidth: 1,
    borderTopColor: colors.border,
    borderRadius: radius.sm,
  },
  pressed: { backgroundColor: colors.slateTint },
  label: { fontSize: 15, color: colors.slate },
  value: { fontSize: 16, fontWeight: '800', color: colors.slate },
});
