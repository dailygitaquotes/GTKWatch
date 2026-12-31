import { StyleSheet, Text, View } from 'react-native';
import { colors } from '../theme';
import type { Business, Spotlight } from '../types';
import { openWhatsApp } from '../utils/actions';
import { ActionButton } from './ActionButtons';
import { Badge, SampleBadge } from './Badge';
import { Card } from './Card';

export function SpotlightCard({ business, spotlight }: { business: Business; spotlight: Spotlight }) {
  return (
    <Card style={styles.card}>
      <View style={styles.top}>
        <Badge label="Local Spotlight · Made in Sikkim" tone="gold" icon="star" />
        <SampleBadge show={business.sample} />
      </View>
      <Text style={styles.name}>{business.name}</Text>
      <Text style={styles.maker}>
        {spotlight.maker} · {business.locality}
      </Text>
      <Text style={styles.story}>{spotlight.story}</Text>
      <View style={styles.actions}>
        <ActionButton
          icon="logo-whatsapp"
          label="WhatsApp"
          variant="whatsapp"
          accessibilityLabel={`WhatsApp ${business.name}`}
          onPress={() => openWhatsApp(business.phone, `Hi, I saw ${business.name} in the Local Spotlight on GTK Watch.`)}
        />
      </View>
    </Card>
  );
}

const styles = StyleSheet.create({
  card: { borderColor: colors.gold },
  top: { flexDirection: 'row', justifyContent: 'space-between' },
  name: { fontSize: 17, fontWeight: '800', color: colors.slate, marginTop: 7 },
  maker: { fontSize: 13, fontWeight: '600', color: colors.textMuted },
  story: { fontSize: 14, lineHeight: 20, color: colors.slate, marginTop: 4 },
  actions: { flexDirection: 'row', marginTop: 10 },
});
