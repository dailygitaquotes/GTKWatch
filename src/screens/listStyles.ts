import { StyleSheet } from 'react-native';
import { colors, space } from '../theme';

/** Layout shared by the Services, Rent and Local lists. */
export const listStyles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.mist },
  list: { flex: 1, borderTopWidth: 1, borderTopColor: colors.border, marginTop: 5 },
  content: { padding: space.lg, paddingTop: space.md, paddingBottom: space.xl, gap: 10 },
  count: { fontSize: 13, fontWeight: '600', color: colors.textMuted },
});
