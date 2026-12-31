import { StyleSheet, Text, View } from 'react-native';
import { postAge } from '../data';
import { colors, space } from '../theme';
import type { CivicCategory, CivicPost } from '../types';
import { callNumber, openInBrowser, sharePost } from '../utils/actions';
import { formatMinutesAgo } from '../utils/format';
import { ActionButton } from './ActionButtons';
import { Badge, SampleBadge } from './Badge';
import type { IconName, Tone } from './Badge';
import { Card } from './Card';

const LOOK: Record<CivicCategory, { tone: Tone; icon: IconName; label: string }> = {
  Alerts: { tone: 'slate', icon: 'megaphone', label: 'Alert' },
  'Lost & Found': { tone: 'slate', icon: 'search', label: 'Lost & Found' },
  'Blood / Emergency': { tone: 'red', icon: 'medkit', label: 'Blood / Emergency' },
  Events: { tone: 'blue', icon: 'calendar', label: 'Event' },
  Jobs: { tone: 'emerald', icon: 'briefcase', label: 'Job' },
};

export function CivicCard({ post }: { post: CivicPost }) {
  const look = LOOK[post.category];
  const phone = post.phone;
  const sourceUrl = post.sourceUrl;
  return (
    <Card>
      <View style={styles.top}>
        <Badge label={look.label} tone={look.tone} icon={look.icon} />
        <SampleBadge show={post.sample} />
        <Text style={styles.time}>{formatMinutesAgo(postAge(post))}</Text>
      </View>
      <Text style={styles.title}>{post.title}</Text>
      <Text style={styles.description}>{post.description}</Text>
      <Text style={styles.area}>
        {post.locality}
        {post.sourceName ? ` · Source: ${post.sourceName}` : ''}
      </Text>
      <View style={styles.actions}>
        {phone ? (
          <ActionButton
            icon="call-outline"
            label="Call"
            accessibilityLabel={`Call about ${post.title}`}
            onPress={() => callNumber(phone)}
          />
        ) : null}
        {sourceUrl ? (
          <ActionButton
            icon="open-outline"
            label="Read more"
            accessibilityLabel={`Read more about ${post.title}`}
            onPress={() => openInBrowser(sourceUrl)}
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
  top: { flexDirection: 'row', alignItems: 'center', gap: space.sm },
  time: { flex: 1, textAlign: 'right', fontSize: 13, color: colors.textMuted },
  title: { fontSize: 16, fontWeight: '700', color: colors.slate, marginTop: 7 },
  description: { fontSize: 14, lineHeight: 20, color: colors.slate, marginTop: 2 },
  area: { fontSize: 13, fontWeight: '600', color: colors.textMuted, marginTop: 4 },
  actions: { flexDirection: 'row', gap: space.sm, marginTop: 10 },
});
