import { Ionicons } from '@expo/vector-icons';
import { useState } from 'react';
import { Modal, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { holidays } from '../data';
import { colors, radius, space } from '../theme';
import type { Holiday } from '../types';
import { Card } from './Card';

const MONTHS = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
];
const DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const IST_MS = 5.5 * 60 * 60 * 1000;

/** Today's date in India as YYYY-MM-DD. */
const today = () => new Date(Date.now() + IST_MS).toISOString().slice(0, 10);
const lastDay = (h: Holiday) => h.endDate ?? h.date;
const weekday = (date: string) => DAYS[new Date(`${date}T00:00:00Z`).getUTCDay()];
const dayNumber = (date: string) => Number(date.slice(8));

function dateLabel(h: Holiday): string {
  const month = MONTHS[Number(h.date.slice(5, 7)) - 1];
  return h.endDate
    ? `${weekday(h.date)} ${dayNumber(h.date)} to ${weekday(h.endDate)} ${dayNumber(h.endDate)} ${month}`
    : `${weekday(h.date)}, ${dayNumber(h.date)} ${month}`;
}

export function CalendarCard() {
  const [open, setOpen] = useState(false);
  const next = holidays.find((h) => !h.restricted && lastDay(h) >= today());
  return (
    <Card style={styles.card}>
      <Pressable accessibilityRole="button" onPress={() => setOpen(true)} style={styles.head}>
        <Ionicons name="calendar" size={17} color={colors.slate} />
        <View style={styles.headTexts}>
          <Text style={styles.headTitle}>Government holidays</Text>
          {next ? (
            <Text style={styles.next}>
              {next.date <= today() ? 'Today' : 'Next'}: {next.name}, {dateLabel(next)}
            </Text>
          ) : null}
        </View>
        <Ionicons name="chevron-forward" size={18} color={colors.textMuted} />
      </Pressable>
      <Modal visible={open} animationType="slide" onRequestClose={() => setOpen(false)}>
        {open ? <Calendar onClose={() => setOpen(false)} /> : null}
      </Modal>
    </Card>
  );
}

function Calendar({ onClose }: { onClose: () => void }) {
  const insets = useSafeAreaInsets();
  const now = today();
  // Months are "YYYY-MM". Only months covered by the government list can be opened.
  const first = `${holidays[0]?.date.slice(0, 4)}-01`;
  const last = holidays.at(-1)?.date.slice(0, 7) ?? first;
  const current = now.slice(0, 7);
  const [month, setMonth] = useState(current < first ? first : current > last ? last : current);

  const year = Number(month.slice(0, 4));
  const index = Number(month.slice(5)) - 1;
  const move = (step: number) => {
    const d = new Date(Date.UTC(year, index + step, 1));
    setMonth(d.toISOString().slice(0, 7));
  };

  const inMonth = holidays.filter((h) => h.date.startsWith(month));
  const blanks = new Date(Date.UTC(year, index, 1)).getUTCDay();
  const count = new Date(Date.UTC(year, index + 1, 0)).getUTCDate();
  const cells: (number | null)[] = [
    ...Array<null>(blanks).fill(null),
    ...Array.from({ length: count }, (_, i) => i + 1),
  ];
  while (cells.length % 7) cells.push(null);

  // The notice also closes offices on every second and fourth Saturday of its year.
  const firstSaturday = 7 - blanks;
  const closedSaturdays = month.slice(0, 4) === first.slice(0, 4) ? [firstSaturday + 7, firstSaturday + 21] : [];

  return (
    <View style={[styles.screen, { paddingTop: insets.top + space.sm }]}>
      <View style={styles.bar}>
        <Text accessibilityRole="header" style={styles.title}>
          Government holidays
        </Text>
        <Pressable accessibilityRole="button" accessibilityLabel="Close calendar" hitSlop={10} onPress={onClose}>
          <Ionicons name="close" size={26} color={colors.slate} />
        </Pressable>
      </View>

      <ScrollView contentContainerStyle={{ padding: space.lg, paddingBottom: insets.bottom + space.xl }}>
        <Card>
          <View style={styles.monthRow}>
            <Arrow icon="chevron-back" label="Previous month" disabled={month <= first} onPress={() => move(-1)} />
            <Text accessibilityLiveRegion="polite" style={styles.month}>
              {MONTHS[index]} {year}
            </Text>
            <Arrow icon="chevron-forward" label="Next month" disabled={month >= last} onPress={() => move(1)} />
          </View>
          <View style={styles.grid}>
            {DAYS.map((d) => (
              <Text key={d} style={[styles.cell, styles.dayName]}>
                {d}
              </Text>
            ))}
            {cells.map((day, i) => {
              const date = day ? `${month}-${String(day).padStart(2, '0')}` : '';
              const holiday = day ? inMonth.find((h) => h.date <= date && date <= lastDay(h)) : undefined;
              const full = holiday && !holiday.restricted;
              const saturday = !!day && closedSaturdays.includes(day);
              return (
                <View key={i} style={styles.cell}>
                  {day ? (
                    <View
                      accessible
                      accessibilityLabel={`${day} ${MONTHS[index]}${holiday ? `, ${holiday.name}` : ''}${saturday ? ', offices closed' : ''}`}
                      style={[
                        styles.day,
                        saturday && styles.saturday,
                        full && styles.full,
                        holiday?.restricted && styles.restricted,
                        date === now && styles.today,
                      ]}
                    >
                      <Text style={[styles.dayText, i % 7 === 0 && styles.sunday, full && styles.fullText]}>{day}</Text>
                    </View>
                  ) : null}
                </View>
              );
            })}
          </View>
        </Card>

        <View style={styles.list}>
          {inMonth.length ? (
            inMonth.map((h) => (
              <View key={h.date + h.name} style={styles.row}>
                <View style={[styles.mark, h.restricted ? styles.restricted : styles.full]} />
                <View style={styles.rowTexts}>
                  <Text style={styles.name}>{h.name}</Text>
                  <Text style={styles.date}>
                    {dateLabel(h)}
                    {h.restricted ? ' · Restricted holiday' : ''}
                  </Text>
                </View>
              </View>
            ))
          ) : (
            <Text style={styles.date}>No festivals or public holidays this month.</Text>
          )}
          {closedSaturdays.length ? (
            <View style={styles.row}>
              <View style={[styles.mark, styles.saturday]} />
              <View style={styles.rowTexts}>
                <Text style={styles.name}>Second and fourth Saturday</Text>
                <Text style={styles.date}>
                  Sat {closedSaturdays[0]} and Sat {closedSaturdays[1]} {MONTHS[index]} · Offices closed
                </Text>
              </View>
            </View>
          ) : null}
        </View>

        <Text style={styles.note}>
          From the Sikkim Home Department holiday list for 2027 (No. 107/Home/2026). Dates can change, so check before
          you plan. On a restricted holiday, offices stay open and staff may choose to take leave.
        </Text>
      </ScrollView>
    </View>
  );
}

function Arrow(props: { icon: 'chevron-back' | 'chevron-forward'; label: string; disabled: boolean; onPress: () => void }) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={props.label}
      accessibilityState={{ disabled: props.disabled }}
      disabled={props.disabled}
      onPress={props.onPress}
      style={[styles.arrow, props.disabled && styles.disabled]}
    >
      <Ionicons name={props.icon} size={22} color={colors.slate} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: { padding: 0 },
  head: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 9,
    minHeight: 46,
    paddingHorizontal: space.md,
    paddingVertical: 8,
  },
  headTexts: { flex: 1 },
  headTitle: { fontSize: 15, fontWeight: '700', color: colors.slate },
  next: { fontSize: 13, color: colors.textMuted, marginTop: 1 },

  screen: { flex: 1, backgroundColor: colors.mist },
  bar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: space.lg,
    minHeight: 48,
  },
  title: { fontSize: 21, fontWeight: '800', color: colors.slate },
  monthRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  month: { fontSize: 17, fontWeight: '700', color: colors.slate },
  arrow: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
  disabled: { opacity: 0.25 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', marginTop: 4 },
  cell: { width: `${100 / 7}%`, alignItems: 'center', paddingVertical: 3 },
  dayName: { textAlign: 'center', fontSize: 12, fontWeight: '600', color: colors.textMuted, paddingBottom: 6 },
  day: { width: 36, height: 36, borderRadius: 18, alignItems: 'center', justifyContent: 'center' },
  dayText: { fontSize: 15, color: colors.slate },
  sunday: { color: colors.redText },
  full: { backgroundColor: colors.slate },
  fullText: { color: '#FFFFFF', fontWeight: '700' },
  restricted: { borderWidth: 1.5, borderColor: colors.slate },
  saturday: { backgroundColor: '#CBD5E1' },
  today: { borderWidth: 2, borderColor: colors.gold },
  list: { marginTop: space.lg, gap: space.md },
  row: { flexDirection: 'row', gap: 10 },
  mark: { width: 12, height: 12, borderRadius: radius.pill, marginTop: 5 },
  rowTexts: { flex: 1 },
  name: { fontSize: 16, fontWeight: '700', color: colors.slate },
  date: { fontSize: 14, color: colors.textMuted, marginTop: 1 },
  note: { fontSize: 12, lineHeight: 18, color: colors.textMuted, marginTop: space.xl },
});
