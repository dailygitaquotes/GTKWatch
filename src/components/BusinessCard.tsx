import { StyleSheet, Text, View } from 'react-native';
import { colors, space } from '../theme';
import type { Business } from '../types';
import { callNumber, openInstagram, openWhatsApp } from '../utils/actions';
import { ActionButton } from './ActionButtons';
import { SampleBadge } from './Badge';
import { BookmarkButton } from './BookmarkButton';
import { Card } from './Card';
import { MetaRow } from './MetaRow';
import { RidgeBanner } from './RidgeBanner';

export function BusinessCard({ business }: { business: Business }) {
  const instagram = business.instagram;
  return (
    <Card style={styles.card}>
      <RidgeBanner category={business.category} />
      {business.tag ? (
        <View style={styles.tag}>
          <Text style={styles.tagText}>{business.tag}</Text>
        </View>
      ) : null}
      <View style={styles.body}>
        <View style={styles.top}>
          <Text style={styles.name}>{business.name}</Text>
          <SampleBadge show={business.sample} />
          <BookmarkButton kind="business" id={business.id} name={business.name} />
        </View>
        <Text style={styles.pitch}>{business.pitch}</Text>
        <View style={styles.meta}>
          <MetaRow icon="location-outline" text={business.locality} />
          <MetaRow icon="time-outline" text={business.hours} />
        </View>
        <View style={styles.actions}>
          <ActionButton
            icon="logo-whatsapp"
            label="WhatsApp"
            variant="whatsapp"
            accessibilityLabel={`WhatsApp ${business.name}`}
            onPress={() => openWhatsApp(business.phone, `Hi, I found ${business.name} on GTK Watch.`)}
          />
          {instagram ? (
            <ActionButton
              icon="logo-instagram"
              label={`${business.name} on Instagram`}
              iconOnly
              onPress={() => openInstagram(instagram)}
            />
          ) : null}
          <ActionButton
            icon="call-outline"
            label={`Call ${business.name}`}
            iconOnly
            onPress={() => callNumber(business.phone)}
          />
        </View>
      </View>
    </Card>
  );
}

const styles = StyleSheet.create({
  card: { padding: 0 },
  tag: {
    position: 'absolute',
    top: 12,
    right: 12,
    backgroundColor: colors.slate,
    borderRadius: 999,
    paddingHorizontal: 9,
    paddingVertical: 4,
  },
  tagText: { color: '#FFFFFF', fontSize: 12, fontWeight: '700' },
  body: { padding: space.md, paddingTop: 8 },
  top: { flexDirection: 'row', alignItems: 'center', gap: space.sm },
  name: { flex: 1, fontSize: 16, fontWeight: '700', color: colors.slate },
  pitch: { fontSize: 14, lineHeight: 20, color: colors.slate, marginTop: 1 },
  meta: { flexDirection: 'row', flexWrap: 'wrap', columnGap: space.lg, rowGap: 3, marginTop: 6 },
  actions: { flexDirection: 'row', gap: space.sm, marginTop: 10 },
});
