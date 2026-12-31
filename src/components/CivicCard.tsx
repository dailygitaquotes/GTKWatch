import { StyleSheet, Text, View } from 'react-native';
import { colors, space } from '../theme';
import type { CivicCategory, CivicPost } from '../types';
import { callNumber, sharePost } from '../utils/actions';
import { formatMinutesAgo } from '../utils/format';
import { ActionButton } from './ActionButtons';
import { Badge } from './Badge';
import type { IconName, Tone } from './Badge';
import { Card } from './Card';

const LOOK: Record<CivicCategory, { tone: Tone; icon: IconName; label: string }> = {
  Alerts: { tone: 'slate', icon: 'megaphone', label: 'Alert' },
  'Lost & Found': { tone: 'slate', icon: 'search', label: 'Lost & Found' },
  'Blood / Emergency': { tone: 'red', icon: 'medkit', label: 'Blood / Emergency' },
  Events: { tone: 'blue', icon: 'calendar', label: 'Event' },
};

export function CivicCard({ post }: { post: CivicPost }) {
  const look = LOOK[post.category];
  const phone = post.phone;
  return (
    <Card>
      <View style={styles.top}>
        <Badge label={look.label} tone={look.tone} icon={look.icon} />
        <Text style={styles.time}>{formatMinutesAgo(post.minutesAgo)}</Text>
      </View>
      <Text style={styles.title}>{post.title}</Text>
      <Text style={styles.description}>{post.description}</Text>
      <Text style={styles.area}>{post.locality}</Text>
      <View style={styles.actions}>
        {phone ? (
          <ActionButton
            icon="call-outline"
            label="Call"
            accessibilityLabel={`Call about ${post.title}`}
            onPress={() => callNumber(phone)}
          />
        ) : null}
        <ActionButton
          icon="share-social-outline"
          label="Share"
          accessibilityLabel={`Share: ${post.title}`}
          onPress={() => sharePost(post)}
        />
      </View>
    </Card>
  );
}

const styles = StyleSheet.create({
  top: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  time: { fontSize: 13, color: colors.textMuted },
  title: { fontSize: 16, fontWeight: '700', color: colors.slate, marginTop: 7 },
  description: { fontSize: 14, lineHeight: 20, color: colors.slate, marginTop: 2 },
  area: { fontSize: 13, fontWeight: '600', color: colors.textMuted, marginTop: 4 },
  actions: { flexDirection: 'row', gap: space.sm, marginTop: 10 },
});
