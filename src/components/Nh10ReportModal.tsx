import { Ionicons } from '@expo/vector-icons';
import { useState } from 'react';
import { KeyboardAvoidingView, Modal, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useApp } from '../context/AppContext';
import { colors, radius, space } from '../theme';
import { NH10_HOTSPOTS, NH10_LEVELS } from '../types';
import type { Nh10Hotspot, Nh10Level, Nh10Report } from '../types';
import { notify } from '../utils/dialog';
import { formatMinutesAgo, minutesSince } from '../utils/format';
import { newId } from '../utils/storage';

const SELECTED_COLOR: Record<Nh10Level, string> = {
  Clear: colors.emerald,
  Slow: colors.gold,
  Blocked: colors.red,
};

export function Nh10ReportModal({ visible, onClose }: { visible: boolean; onClose: () => void }) {
  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      {/* Mounted only while open, so the form always starts empty. */}
      {visible ? <ReportForm onClose={onClose} /> : null}
    </Modal>
  );
}

function ReportForm({ onClose }: { onClose: () => void }) {
  const insets = useSafeAreaInsets();
  const { nh10Reports, addNh10Report, removeNh10Report } = useApp();
  const [level, setLevel] = useState<Nh10Level | null>(null);
  const [hotspot, setHotspot] = useState<Nh10Hotspot | null>(null);
  const [note, setNote] = useState('');
  const [showError, setShowError] = useState(false);
  const [saving, setSaving] = useState(false);

  const save = async () => {
    if (saving) return;
    if (!level || !hotspot) {
      setShowError(true);
      return;
    }
    const report: Nh10Report = {
      id: newId(),
      level,
      hotspot,
      note: note.trim(),
      createdAt: new Date().toISOString(),
      status: 'pending',
    };
    setSaving(true);
    try {
      await addNh10Report(report);
      onClose();
    } catch {
      setSaving(false);
      notify('Not saved', 'Your phone may be out of storage. Please try again.');
    }
  };

  return (
    <KeyboardAvoidingView behavior="padding" style={styles.overlay}>
      <Pressable accessibilityLabel="Close" style={styles.backdrop} onPress={onClose} />
      <View style={[styles.sheet, { paddingBottom: insets.bottom + space.md }]}>
        <View style={styles.head}>
          <Text accessibilityRole="header" style={styles.title}>
            Report NH10
          </Text>
          <Pressable accessibilityRole="button" accessibilityLabel="Close report" hitSlop={10} onPress={onClose}>
            <Ionicons name="close" size={24} color={colors.slate} />
          </Pressable>
        </View>
        <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={styles.content}>
          <Text style={styles.label}>How is the road?</Text>
          <View style={styles.levels}>
            {NH10_LEVELS.map((l) => {
              const on = l === level;
              const color = SELECTED_COLOR[l];
              return (
                <Pressable
                  key={l}
                  accessibilityRole="radio"
                  accessibilityState={{ checked: on }}
                  onPress={() => setLevel(l)}
                  style={[styles.level, on && { borderColor: color, backgroundColor: colors.slateTint }]}
                >
                  <View style={[styles.dot, { backgroundColor: color }]} />
                  <Text style={styles.optionText}>{l}</Text>
                </Pressable>
              );
            })}
          </View>

          <Text style={styles.label}>Where?</Text>
          <View style={styles.spots}>
            {NH10_HOTSPOTS.map((h) => {
              const on = h === hotspot;
              return (
                <Pressable
                  key={h}
                  accessibilityRole="radio"
                  accessibilityState={{ checked: on }}
                  onPress={() => setHotspot(h)}
                  style={[styles.spot, on && styles.spotOn]}
                >
                  <Text style={[styles.optionText, on && styles.spotTextOn]}>{h}</Text>
                </Pressable>
              );
            })}
          </View>

          <Text style={styles.label}>Short note (optional)</Text>
          <TextInput
            accessibilityLabel="Short note"
            value={note}
            onChangeText={setNote}
            placeholder="e.g. Long line of cars, 20 min wait"
            placeholderTextColor={colors.textMuted}
            maxLength={120}
            style={styles.input}
          />

          {showError && (!level || !hotspot) ? (
            <Text accessibilityLiveRegion="polite" style={styles.error}>
              {!level ? 'Choose Clear, Slow or Blocked.' : 'Choose a place.'}
            </Text>
          ) : null}
          <Pressable
            accessibilityRole="button"
            disabled={saving}
            onPress={save}
            style={({ pressed }) => [styles.save, (pressed || saving) && styles.pressed]}
          >
            <Text style={styles.saveText}>Save report</Text>
          </Pressable>
          <Text style={styles.help}>Saved on this phone as "Pending verification". Do not use the app while driving.</Text>

          {nh10Reports.length ? <Text style={styles.label}>My reports</Text> : null}
          {nh10Reports.map((r) => (
            <View key={r.id} style={styles.report}>
              <View style={[styles.dot, { backgroundColor: SELECTED_COLOR[r.level] }]} />
              <View style={styles.reportTexts}>
                <Text style={styles.optionText}>
                  {r.level} at {r.hotspot}
                </Text>
                {r.note ? <Text style={styles.reportNote}>{r.note}</Text> : null}
                <Text style={styles.reportMeta}>
                  {formatMinutesAgo(minutesSince(r.createdAt))} · Pending verification
                </Text>
              </View>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={`Delete report: ${r.level} at ${r.hotspot}`}
                hitSlop={10}
                onPress={() => removeNh10Report(r.id).catch(() => notify('Not deleted', 'Please try again.'))}
              >
                <Ionicons name="trash-outline" size={19} color={colors.textMuted} />
              </Pressable>
            </View>
          ))}
        </ScrollView>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  overlay: { flex: 1, justifyContent: 'flex-end' },
  backdrop: { ...StyleSheet.absoluteFill, backgroundColor: 'rgba(15,23,42,0.45)' },
  sheet: {
    backgroundColor: colors.card,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    maxHeight: '88%',
  },
  head: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: space.lg,
    paddingTop: space.lg,
    paddingBottom: space.xs,
  },
  title: { fontSize: 19, fontWeight: '800', color: colors.slate },
  content: { paddingHorizontal: space.lg, paddingBottom: space.sm },
  label: { fontSize: 14, fontWeight: '700', color: colors.slate, marginTop: 14, marginBottom: 7 },
  levels: { flexDirection: 'row', gap: space.sm },
  level: {
    flex: 1,
    minHeight: 46,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 7,
    borderRadius: radius.sm,
    borderWidth: 2,
    borderColor: colors.border,
  },
  dot: { width: 11, height: 11, borderRadius: 6 },
  optionText: { fontSize: 14, fontWeight: '700', color: colors.slate },
  spots: { flexDirection: 'row', flexWrap: 'wrap', gap: space.sm },
  spot: {
    minHeight: 40,
    justifyContent: 'center',
    paddingHorizontal: 14,
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: '#CBD5E1',
  },
  spotOn: { backgroundColor: colors.slate, borderColor: colors.slate },
  spotTextOn: { color: '#FFFFFF' },
  input: {
    minHeight: 46,
    borderWidth: 1,
    borderColor: '#CBD5E1',
    borderRadius: radius.sm,
    paddingHorizontal: 12,
    fontSize: 16,
    color: colors.slate,
  },
  error: { fontSize: 14, color: colors.red, marginTop: 10 },
  save: {
    minHeight: 48,
    borderRadius: radius.sm,
    backgroundColor: colors.slate,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 14,
  },
  pressed: { opacity: 0.75 },
  saveText: { fontSize: 15, fontWeight: '700', color: '#FFFFFF' },
  help: { fontSize: 12, lineHeight: 17, color: colors.textMuted, marginTop: 8 },
  report: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingVertical: 9,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  reportTexts: { flex: 1 },
  reportNote: { fontSize: 13, color: colors.slate },
  reportMeta: { fontSize: 12, color: colors.textMuted },
});
