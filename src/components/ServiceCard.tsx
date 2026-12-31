import { StyleSheet, Text, View } from 'react-native';
import { colors, space } from '../theme';
import type { Service } from '../types';
import { CallWhatsAppRow } from './ActionButtons';
import { Badge, SampleBadge } from './Badge';
import { BookmarkButton } from './BookmarkButton';
import { Card } from './Card';

export function ServiceCard({ service }: { service: Service }) {
  return (
    <Card>
      <View style={styles.top}>
        <Text style={styles.name}>{service.name}</Text>
        <SampleBadge show={service.sample} />
        {service.verified ? <Badge label="Verified" tone="gold" icon="shield-checkmark" /> : null}
        <BookmarkButton kind="service" id={service.id} name={service.name} />
      </View>
      <Text style={styles.trade}>
        {service.trade} · {service.locality}
      </Text>
      <Text style={styles.note}>{service.note}</Text>
      <CallWhatsAppRow
        name={service.name}
        phone={service.phone}
        message={`Hi, I saw your ${service.trade} listing on GTK Watch.`}
      />
    </Card>
  );
}

const styles = StyleSheet.create({
  top: { flexDirection: 'row', alignItems: 'center', gap: space.sm },
  name: { flex: 1, fontSize: 16, fontWeight: '700', color: colors.slate },
  trade: { fontSize: 13, fontWeight: '600', color: colors.textMuted },
  note: { fontSize: 14, lineHeight: 20, color: colors.slate, marginTop: 4 },
});
