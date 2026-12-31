import { Ionicons } from '@expo/vector-icons';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { colors, space } from '../theme';
import type { Submission } from '../types';
import { formatMinutesAgo, formatRupees, minutesSince } from '../utils/format';
import { Badge } from './Badge';
import type { IconName, Tone } from './Badge';
import { Card } from './Card';
import { MetaRow } from './MetaRow';

const STATUS: Record<Submission['status'], { label: string; tone: Tone; icon: IconName }> = {
  pending: { label: 'Pending Approval', tone: 'slate', icon: 'hourglass-outline' },
  approved: { label: 'Approved', tone: 'emerald', icon: 'checkmark-circle' },
  rejected: { label: 'Not approved', tone: 'red', icon: 'close-circle' },
};

export function SubmissionCard({ submission: s, onDelete }: { submission: Submission; onDelete: () => void }) {
  const status = STATUS[s.status];
  return (
    <Card>
      <View style={styles.top}>
        <Badge label={status.label} tone={status.tone} icon={status.icon} />
        <Text style={styles.time}>{formatMinutesAgo(minutesSince(s.createdAt))}</Text>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`Delete ${s.title}`}
          hitSlop={8}
          onPress={onDelete}
          style={styles.delete}
        >
          <Ionicons name="trash-outline" size={19} color={colors.textMuted} />
        </Pressable>
      </View>
      <Text style={styles.title}>{s.title}</Text>
      {s.price !== undefined ? (
        <Text style={styles.price}>
          {formatRupees(s.price)}
          {s.category === 'Rent' ? ' / month' : ''}
        </Text>
      ) : null}
      <Text style={styles.description}>{s.description}</Text>
      <View style={styles.meta}>
        <MetaRow icon="pricetag-outline" text={s.category} />
        <MetaRow icon="location-outline" text={s.locality} />
        <MetaRow icon="call-outline" text={s.phone} />
      </View>
    </Card>
  );
}

const styles = StyleSheet.create({
  top: { flexDirection: 'row', alignItems: 'center', gap: space.sm },
  time: { flex: 1, textAlign: 'right', fontSize: 13, color: colors.textMuted },
  delete: { width: 32, height: 32, alignItems: 'center', justifyContent: 'center' },
  title: { fontSize: 16, fontWeight: '700', color: colors.slate, marginTop: 5 },
  price: { fontSize: 16, fontWeight: '700', color: colors.slate, marginTop: 2 },
  description: { fontSize: 14, lineHeight: 20, color: colors.slate, marginTop: 4 },
  meta: { flexDirection: 'row', flexWrap: 'wrap', columnGap: space.lg, rowGap: 3, marginTop: 6 },
});
