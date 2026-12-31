import { Ionicons } from '@expo/vector-icons';
import { StyleSheet, View } from 'react-native';
import type { BusinessCategory } from '../types';
import type { IconName } from './Badge';

// Placeholder until businesses upload a photo: a small ridgeline drawn with
// plain Views, coloured by category. Replace with an <Image> later.
const SCENES: Record<BusinessCategory, { sky: string; far: string; near: string; icon: IconName }> = {
  'Home Kitchens & Bakers': { sky: '#F6E7D8', far: '#DDBFA3', near: '#A9775A', icon: 'restaurant-outline' },
  'Handmade & Craft': { sky: '#EADFEA', far: '#C3AAC6', near: '#7F6189', icon: 'color-palette-outline' },
  'Cafes & Homestays': { sky: '#DCEAE4', far: '#A5C5B8', near: '#54806F', icon: 'cafe-outline' },
  'Tours & Rentals': { sky: '#DBE8F3', far: '#A2BFD8', near: '#4F7599', icon: 'bicycle-outline' },
  'Creative Services': { sky: '#E2E6F4', far: '#B0B9DE', near: '#636FA6', icon: 'camera-outline' },
};

export function RidgeBanner({ category, height = 64 }: { category: BusinessCategory; height?: number }) {
  const s = SCENES[category];
  const peak = (left: `${number}%`, top: number, size: number, color: string) => (
    <View style={[styles.peak, { left, top, width: size, height: size, backgroundColor: color }]} />
  );
  return (
    <View style={[styles.banner, { height, backgroundColor: s.sky }]} accessible={false}>
      {peak('4%', 26, 130, s.far)}
      {peak('38%', 14, 150, s.far)}
      {peak('74%', 32, 120, s.far)}
      {peak('-12%', 50, 130, s.near)}
      {peak('22%', 44, 140, s.near)}
      {peak('62%', 52, 170, s.near)}
      <View style={styles.icon}>
        <Ionicons name={s.icon} size={20} color={s.near} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  banner: { overflow: 'hidden' },
  peak: { position: 'absolute', transform: [{ rotate: '45deg' }], borderRadius: 6 },
  icon: {
    position: 'absolute',
    left: 12,
    top: 13,
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
  },
});
