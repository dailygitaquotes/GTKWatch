import { Pressable, StyleSheet, Text, View } from 'react-native';
import { colors, space } from '../theme';

interface Props {
  title: string;
  message: string;
  actionLabel?: string;
  onAction?: () => void;
}

export function EmptyState({ title, message, actionLabel, onAction }: Props) {
  return (
    <View style={styles.wrap}>
      <Text style={styles.title}>{title}</Text>
      <Text style={styles.message}>{message}</Text>
      {actionLabel && onAction ? (
        <Pressable accessibilityRole="button" onPress={onAction} hitSlop={8} style={styles.action}>
          <Text style={styles.actionText}>{actionLabel}</Text>
        </Pressable>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { alignItems: 'center', paddingVertical: 40, paddingHorizontal: space.xl },
  title: { fontSize: 17, fontWeight: '700', color: colors.slate, textAlign: 'center' },
  message: { fontSize: 15, lineHeight: 21, color: colors.textMuted, textAlign: 'center', marginTop: 6 },
  action: { marginTop: space.lg, minHeight: 40, justifyContent: 'center' },
  actionText: { fontSize: 15, fontWeight: '700', color: colors.slate, textDecorationLine: 'underline' },
});
