import { useMemo, useState } from 'react';
import { FlatList, StyleSheet, View } from 'react-native';
import { ChipBar, LocalityBar } from '../components/ChipBar';
import { CalendarCard } from '../components/CalendarCard';
import { CivicCard } from '../components/CivicCard';
import { EmptyState } from '../components/EmptyState';
import { HelplineCard, LocalPagesCard } from '../components/QuickListCard';
import { ScreenHeader } from '../components/ScreenHeader';
import { SpotlightCard } from '../components/SpotlightCard';
import { StatusStrip } from '../components/StatusStrip';
import { useApp } from '../context/AppContext';
import { getCivicPosts, getWeeklySpotlight, nh10Status, utilityStatus } from '../data';
import { colors, space } from '../theme';
import { CITY_WIDE, CIVIC_CATEGORIES } from '../types';
import type { CivicCategory } from '../types';

type Filter = 'All' | CivicCategory;
const FILTERS: Filter[] = ['All', ...CIVIC_CATEGORIES];

export function CivicScreen() {
  const { locality, setLocality } = useApp();
  const [filter, setFilter] = useState<Filter>('All');
  const featured = getWeeklySpotlight();

  const posts = useMemo(
    () =>
      getCivicPosts().filter(
        (p) =>
          (filter === 'All' || p.category === filter) &&
          (locality === 'All' || p.locality === locality || p.locality === CITY_WIDE),
      ),
    [filter, locality],
  );

  return (
    <View style={styles.screen}>
      <ScreenHeader title="GTK Watch" subtitle="Gangtok today" />
      <FlatList
        data={posts}
        keyExtractor={(p) => p.id}
        renderItem={({ item }) => (
          <View style={styles.item}>
            <CivicCard post={item} />
          </View>
        )}
        contentContainerStyle={styles.list}
        ListHeaderComponent={
          <View style={styles.header}>
            <View style={styles.item}>
              <StatusStrip nh10={nh10Status} utilities={utilityStatus} />
            </View>
            <View style={styles.item}>
              <CalendarCard />
            </View>
            <View style={styles.item}>
              <HelplineCard />
            </View>
            <View style={styles.item}>
              <LocalPagesCard />
            </View>
            {featured ? (
              <View style={styles.item}>
                <SpotlightCard {...featured} />
              </View>
            ) : null}
            <View>
              <LocalityBar />
              <ChipBar options={FILTERS} value={filter} onChange={setFilter} />
            </View>
          </View>
        }
        ListEmptyComponent={
          <EmptyState
            title="Nothing here right now"
            message="No posts match this area and category."
            actionLabel="Show all posts"
            onAction={() => {
              setFilter('All');
              setLocality('All');
            }}
          />
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.mist },
  list: { paddingTop: 4, paddingBottom: space.xl, gap: 10 },
  header: { gap: 10 },
  item: { paddingHorizontal: space.lg },
});
