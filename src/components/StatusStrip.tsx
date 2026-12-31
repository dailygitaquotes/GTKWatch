import { Ionicons } from '@expo/vector-icons';
import { useEffect, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { OFFICIAL_UPDATES_URL, SAMPLE_DATA, STATUS_STALE_HOURS } from '../config';
import { useApp } from '../context/AppContext';
import { colors, radius, space } from '../theme';
import type { TownStatus, UtilityStatus } from '../types';
import { openInBrowser } from '../utils/actions';
import { formatMinutesAgo, minutesSince } from '../utils/format';
import { resolveStatus } from '../utils/townStatus';
import type { ShownLevel } from '../utils/townStatus';
import { Badge } from './Badge';
import type { IconName, Tone } from './Badge';
import { Nh10ReportModal } from './Nh10ReportModal';

const ICONS: Record<TownStatus['id'], IconName> = {
  nh10_status: 'car-outline',
  power: 'flash-outline',
  water: 'water-outline',
};
const LEVEL_LOOK: Record<ShownLevel, { tone: Tone; icon: IconName }> = {
  Clear: { tone: 'emerald', icon: 'checkmark-circle' },
  Slow: { tone: 'gold', icon: 'time' },
  Alert: { tone: 'alert', icon: 'warning' },
  Blocked: { tone: 'alert', icon: 'close-circle' },
  'Not updated': { tone: 'slate', icon: 'help-circle' },
};

export function StatusStrip({ nh10, utilities }: { nh10: TownStatus; utilities: UtilityStatus[] }) {
  const { nh10Reports } = useApp();
  const now = useMinuteClock();
  const [reporting, setReporting] = useState(false);
  // Older reports stay in the report window but would mislead here.
  const latest = nh10Reports[0];
  const mine = latest && minutesSince(latest.createdAt) < 24 * 60 ? latest : undefined;

  return (
    <View style={styles.panel}>
      <StatusRow label="NH10 Road" status={nh10} now={now} />
      {mine ? (
        <Text style={styles.mine}>
          You reported {mine.level} at {mine.hotspot} · Pending verification
        </Text>
      ) : null}
      <View style={styles.actions}>
        <Pressable
          accessibilityRole="button"
          onPress={() => setReporting(true)}
          style={({ pressed }) => [styles.button, styles.report, pressed && styles.pressed]}
        >
          <Ionicons name="flag-outline" size={15} color={colors.slate} />
          <Text style={[styles.buttonText, styles.reportText]}>Report NH10</Text>
        </Pressable>
        <Pressable
          accessibilityRole="link"
          accessibilityLabel="Official Updates. Opens the Sikkim Police page in your browser"
          onPress={() => openInBrowser(OFFICIAL_UPDATES_URL)}
          style={({ pressed }) => [styles.button, styles.official, pressed && styles.pressed]}
        >
          <Text style={styles.buttonText}>Official Updates</Text>
          <Ionicons name="open-outline" size={15} color="#FFFFFF" />
        </Pressable>
      </View>
      {utilities.map((u) => (
        <View key={u.id} style={styles.divider}>
          <StatusRow label={u.label} status={u} now={now} />
        </View>
      ))}
      {SAMPLE_DATA ? (
        <Text style={[styles.sample, styles.divider]}>Sample data only. This is not live information.</Text>
      ) : null}
      <Nh10ReportModal visible={reporting} onClose={() => setReporting(false)} />
    </View>
  );
}

/** Re-checks the time every minute, so a closure starts and ends while the app is open. */
function useMinuteClock() {
  const [now, setNow] = useState(Date.now);
  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 60_000);
    return () => clearInterval(timer);
  }, []);
  return now;
}

function StatusRow({ label, status, now }: { label: string; status: TownStatus; now: number }) {
  const shown = resolveStatus(status, now, STATUS_STALE_HOURS);
  const look = LEVEL_LOOK[shown.level];
  return (
    <View style={styles.row}>
      <Ionicons name={ICONS[status.id]} size={18} color="#CBD5E1" />
      <View style={styles.texts}>
        <Text style={styles.label}>
          {label}
          <Text style={styles.updated}>
            {'  '}Updated {formatMinutesAgo(status.updatedMinutesAgo).toLowerCase()}
          </Text>
        </Text>
        <Text style={styles.note}>{shown.note}</Text>
        {shown.closure ? <Text style={styles.closure}>{shown.closure}</Text> : null}
      </View>
      <Badge label={shown.level} tone={look.tone} icon={look.icon} />
    </View>
  );
}

const styles = StyleSheet.create({
  panel: { backgroundColor: colors.slate, borderRadius: radius.md, paddingHorizontal: space.md, paddingVertical: 4 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingVertical: 7 },
  divider: { borderTopWidth: 1, borderTopColor: '#334155' },
  texts: { flex: 1 },
  label: { fontSize: 14, fontWeight: '700', color: '#FFFFFF' },
  updated: { fontSize: 12, fontWeight: '400', color: '#B6C2D1' },
  note: { fontSize: 13, color: '#E2E8F0', marginTop: 1 },
  closure: { fontSize: 13, fontWeight: '600', color: '#FCD9A0', marginTop: 1 },
  mine: { fontSize: 12, fontWeight: '600', color: '#FCD9A0', marginLeft: 28, marginBottom: 6 },
  actions: { flexDirection: 'row', gap: space.sm, paddingBottom: 9, paddingTop: 1 },
  button: {
    flex: 1,
    minHeight: 38,
    borderRadius: radius.sm,
    borderWidth: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  report: { backgroundColor: '#FFFFFF', borderColor: '#FFFFFF' },
  official: { borderColor: '#64748B' },
  pressed: { opacity: 0.7 },
  buttonText: { fontSize: 13, fontWeight: '700', color: '#FFFFFF' },
  reportText: { color: colors.slate },
  sample: { fontSize: 12, color: '#B6C2D1', paddingVertical: 6 },
});
