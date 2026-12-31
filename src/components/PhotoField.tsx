import { Ionicons } from '@expo/vector-icons';
import { useState } from 'react';
import { Image, Pressable, StyleSheet, Text, View } from 'react-native';
import { colors, radius, space } from '../theme';
import { notify } from '../utils/dialog';
import { MAX_PHOTOS, photoUri, pickPhotos } from '../utils/photos';

interface Props {
  photos: string[];
  onAdd: (names: string[]) => void;
  onRemove: (name: string) => void;
}

export function PhotoField({ photos, onAdd, onRemove }: Props) {
  const [busy, setBusy] = useState(false);
  const room = MAX_PHOTOS - photos.length;

  const add = async () => {
    if (busy) return;
    setBusy(true);
    try {
      const names = await pickPhotos(room);
      if (names.length) onAdd(names);
    } catch {
      notify("Couldn't add the photo", 'Please try again, or choose a different photo.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <View style={styles.row}>
      {photos.map((name, i) => (
        <View key={name}>
          <Image source={{ uri: photoUri(name) }} accessibilityLabel={`Photo ${i + 1}`} style={styles.photo} />
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={`Remove photo ${i + 1}`}
            hitSlop={8}
            onPress={() => onRemove(name)}
            style={styles.remove}
          >
            <Ionicons name="close" size={15} color="#FFFFFF" />
          </Pressable>
        </View>
      ))}
      {room > 0 ? (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Add photos"
          disabled={busy}
          onPress={add}
          style={({ pressed }) => [styles.photo, styles.add, (pressed || busy) && styles.pressed]}
        >
          <Ionicons name="camera-outline" size={23} color={colors.slate} />
          <Text style={styles.addText}>{busy ? 'Adding…' : 'Add'}</Text>
        </Pressable>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', flexWrap: 'wrap', gap: space.sm },
  photo: { width: 74, height: 74, borderRadius: radius.sm, backgroundColor: colors.slateTint },
  add: {
    alignItems: 'center',
    justifyContent: 'center',
    gap: 2,
    borderWidth: 1,
    borderStyle: 'dashed',
    borderColor: '#94A3B8',
    backgroundColor: colors.card,
  },
  addText: { fontSize: 13, fontWeight: '600', color: colors.slate },
  pressed: { opacity: 0.6 },
  remove: {
    position: 'absolute',
    top: 4,
    right: 4,
    width: 24,
    height: 24,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(15,23,42,0.8)',
  },
});
