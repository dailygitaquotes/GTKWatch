import { Ionicons } from '@expo/vector-icons';
import { Pressable, StyleSheet } from 'react-native';
import { useApp } from '../context/AppContext';
import { colors } from '../theme';
import type { BookmarkKind } from '../types';

export function BookmarkButton({ kind, id, name }: { kind: BookmarkKind; id: string; name: string }) {
  const { isBookmarked, toggleBookmark } = useApp();
  const saved = isBookmarked(kind, id);
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={saved ? `Remove ${name} from saved` : `Save ${name}`}
      accessibilityState={{ selected: saved }}
      hitSlop={8}
      onPress={() => toggleBookmark(kind, id)}
      style={styles.button}
    >
      <Ionicons name={saved ? 'bookmark' : 'bookmark-outline'} size={21} color={saved ? colors.slate : '#7C8BA1'} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: { width: 28, height: 28, alignItems: 'center', justifyContent: 'center' },
});
