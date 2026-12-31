import { StyleSheet, Text, View } from 'react-native';
import { RENT_EXPIRY_DAYS } from '../config';
import { colors, space } from '../theme';
import type { RentListing } from '../types';
import { formatDaysAgo, formatRupees } from '../utils/format';
import { CallWhatsAppRow } from './ActionButtons';
import { SampleBadge } from './Badge';
import { BookmarkButton } from './BookmarkButton';
import { Card } from './Card';
import { MetaRow } from './MetaRow';

export function RentCard({ listing }: { listing: RentListing }) {
  const facts = [
    listing.locality,
    listing.category,
    ...(listing.furnished ? ['Furnished'] : []),
    listing.byOwner ? 'Owner' : 'Broker',
  ];
  return (
    <Card>
      <View style={styles.top}>
        <Text style={styles.price}>
          {formatRupees(listing.pricePerMonth)}
          <Text style={styles.per}> / month</Text>
        </Text>
        <SampleBadge show={listing.sample} />
        <BookmarkButton kind="rent" id={listing.id} name={listing.title} />
      </View>
      <Text style={styles.title}>{listing.title}</Text>
      <Text style={styles.facts}>{facts.join(' · ')}</Text>
      <View style={styles.meta}>
        <MetaRow icon="water-outline" text={listing.water} />
        <MetaRow icon="car-outline" text={listing.parking} />
      </View>
      <Text style={styles.posted}>
        Posted {formatDaysAgo(listing.daysAgo)} · Auto-hides after {RENT_EXPIRY_DAYS} days
      </Text>
      <CallWhatsAppRow
        name={`about ${listing.title}`}
        phone={listing.phone}
        message={`Hi, I saw your listing "${listing.title}" (${listing.locality}) on GTK Watch. Is it still available?`}
      />
    </Card>
  );
}

const styles = StyleSheet.create({
  top: { flexDirection: 'row', alignItems: 'center', gap: space.sm },
  price: { flex: 1, fontSize: 19, fontWeight: '800', color: colors.slate },
  per: { fontSize: 13, fontWeight: '500', color: colors.textMuted },
  title: { fontSize: 15, fontWeight: '600', color: colors.slate },
  facts: { fontSize: 13, fontWeight: '600', color: colors.textMuted, marginTop: 2 },
  meta: { flexDirection: 'row', flexWrap: 'wrap', columnGap: space.lg, rowGap: 3, marginTop: 6 },
  posted: { fontSize: 12, color: colors.textMuted, marginTop: 6 },
});
