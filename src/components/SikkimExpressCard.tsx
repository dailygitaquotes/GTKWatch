import { Ionicons } from '@expo/vector-icons';
import { useState } from 'react';
import { Image, Pressable, StyleSheet, Text, View } from 'react-native';
import { SIKKIM_EXPRESS } from '../config';
import { colors, radius, space } from '../theme';
import type { NewsItem } from '../types';
import { openInBrowser } from '../utils/actions';
import { Card } from './Card';

const SHORT = 4;
const DAY_MS = 24 * 60 * 60 * 1000;

function dayLabel(publishedAt: string): string {
  const time = Date.parse(publishedAt);
  if (Number.isNaN(time)) return '';
  const istDay = (ms: number) => Math.floor((ms + 5.5 * 60 * 60 * 1000) / DAY_MS);
  const days = istDay(Date.now()) - istDay(time);
  if (days <= 0) return 'Today';
  return days === 1 ? 'Yesterday' : `${days} days ago`;
}

/** "11:12 PM" in Indian time. */
function clock(ms: number): string {
  const d = new Date(ms + 5.5 * 60 * 60 * 1000);
  const h = d.getUTCHours();
  return `${h % 12 || 12}:${String(d.getUTCMinutes()).padStart(2, '0')} ${h < 12 ? 'AM' : 'PM'}`;
}

interface Props {
  items: NewsItem[];
  status: 'loading' | 'ready' | 'failed';
  /** When the feed last loaded, or 0. */
  checkedAt: number;
}

export function SikkimExpressCard({ items, status, checkedAt }: Props) {
  const [all, setAll] = useState(false);
  const shown = all ? items : items.slice(0, SHORT);
  return (
    <Card style={styles.card}>
      <View style={styles.head}>
        <Text accessibilityRole="header" style={styles.title}>
          Sikkim Express news
        </Text>
        <Text style={styles.credit}>Credit: Sikkim Express, used with permission</Text>
        {checkedAt ? <Text style={styles.credit}>Last checked {clock(checkedAt)}. Pull down to check again.</Text> : null}
      </View>

      {shown.map((n) => (
        <Pressable
          key={n.id}
          accessibilityRole="link"
          accessibilityLabel={`${n.title}. Opens the Sikkim Express website`}
          onPress={() => openInBrowser(n.url)}
          style={({ pressed }) => [styles.row, pressed && styles.pressed]}
        >
          <View style={styles.texts}>
            <Text style={styles.headline}>{n.title}</Text>
            <Text style={styles.meta}>
              {[dayLabel(n.publishedAt), 'sikkimexpress.com'].filter(Boolean).join(' · ')}
            </Text>
          </View>
          {n.image ? <Image source={{ uri: n.image }} accessibilityIgnoresInvertColors style={styles.photo} /> : null}
        </Pressable>
      ))}

      {!items.length ? (
        <Text style={styles.message}>
          {status === 'failed' ? 'Headlines could not load. Check your internet and pull down to try again.' : 'Loading headlines…'}
        </Text>
      ) : status === 'failed' ? (
        <Text style={styles.message}>No internet. These are the last saved headlines.</Text>
      ) : null}

      {items.length > SHORT ? (
        <Pressable accessibilityRole="button" onPress={() => setAll((v) => !v)} style={styles.action}>
          <Text style={styles.actionText}>{all ? 'Show fewer' : 'Show more headlines'}</Text>
          <Ionicons name={all ? 'chevron-up' : 'chevron-down'} size={17} color={colors.slate} />
        </Pressable>
      ) : null}
      <Pressable
        accessibilityRole="link"
        accessibilityLabel="Classifieds and notices in the Sikkim Express e-paper. Opens their website"
        onPress={() => openInBrowser(SIKKIM_EXPRESS.epaper)}
        style={styles.action}
      >
        <Text style={styles.actionText}>Classifieds in the e-paper</Text>
        <Ionicons name="open-outline" size={17} color={colors.slate} />
      </Pressable>
    </Card>
  );
}

const styles = StyleSheet.create({
  card: { padding: 0 },
  head: { paddingHorizontal: space.md, paddingTop: space.md, paddingBottom: 9 },
  title: { fontSize: 16, fontWeight: '800', color: colors.slate },
  credit: { fontSize: 12, color: colors.textMuted, marginTop: 1 },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.md,
    paddingHorizontal: space.md,
    paddingVertical: 10,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  pressed: { backgroundColor: colors.slateTint },
  texts: { flex: 1 },
  headline: { fontSize: 15, lineHeight: 20, fontWeight: '600', color: colors.slate },
  meta: { fontSize: 12, color: colors.textMuted, marginTop: 3 },
  photo: { width: 76, height: 52, borderRadius: radius.sm, backgroundColor: colors.slateTint },
  message: {
    fontSize: 13,
    color: colors.textMuted,
    paddingHorizontal: space.md,
    paddingVertical: 10,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  action: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    minHeight: 44,
    paddingHorizontal: space.md,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  actionText: { flex: 1, fontSize: 14, fontWeight: '700', color: colors.slate },
});
