import { useMemo, useState } from 'react';
import { FlatList, StyleSheet, Text, View } from 'react-native';
import { ChipBar, LocalityBar } from '../components/ChipBar';
import { EmptyState } from '../components/EmptyState';
import { RentCard } from '../components/RentCard';
import { ScreenHeader } from '../components/ScreenHeader';
import { ToggleChip } from '../components/ToggleChip';
import { useApp } from '../context/AppContext';
import { rentListings } from '../data';
import { RENT_CATEGORIES } from '../types';
import type { RentCategory } from '../types';
import { listStyles } from './listStyles';

type Filter = 'All' | RentCategory;
const FILTERS: Filter[] = ['All', ...RENT_CATEGORIES];

export function RentScreen() {
  const { locality, setLocality, isBookmarked, bookmarkCount } = useApp();
  const [filter, setFilter] = useState<Filter>('All');
  const [furnished, setFurnished] = useState(false);
  const [ownerOnly, setOwnerOnly] = useState(false);
  const [savedOnly, setSavedOnly] = useState(false);

  const results = useMemo(
    () =>
      rentListings.filter(
        (r) =>
          (filter === 'All' || r.category === filter) &&
          (locality === 'All' || r.locality === locality) &&
          (!furnished || r.furnished) &&
          (!ownerOnly || r.byOwner) &&
          (!savedOnly || isBookmarked('rent', r.id)),
      ),
    [filter, locality, furnished, ownerOnly, savedOnly, isBookmarked],
  );

  const clearFilters = () => {
    setFilter('All');
    setLocality('All');
    setFurnished(false);
    setOwnerOnly(false);
    setSavedOnly(false);
  };

  return (
    <View style={listStyles.screen}>
      <ScreenHeader
        title="Rent"
        subtitle="Homes, shops and parking"
        saved={{ count: bookmarkCount('rent'), on: savedOnly, onToggle: () => setSavedOnly((v) => !v) }}
      />
      <ChipBar options={FILTERS} value={filter} onChange={setFilter} />
      <LocalityBar />
      <View style={styles.toggles}>
        <Text style={[listStyles.count, styles.count]}>
          {results.length} {results.length === 1 ? 'listing' : 'listings'}
        </Text>
        <ToggleChip label="Furnished" on={furnished} onToggle={() => setFurnished((v) => !v)} />
        <ToggleChip label="Owner only" on={ownerOnly} onToggle={() => setOwnerOnly((v) => !v)} />
      </View>
      <FlatList
        data={results}
        keyExtractor={(r) => r.id}
        renderItem={({ item }) => <RentCard listing={item} />}
        style={listStyles.list}
        contentContainerStyle={listStyles.content}
        ListEmptyComponent={
          savedOnly && bookmarkCount('rent') === 0 ? (
            <EmptyState
              title="No saved places yet"
              message="Tap the bookmark on any card to keep it here."
              actionLabel="Browse rentals"
              onAction={clearFilters}
            />
          ) : (
            <EmptyState
              title="No matches"
              message="Try another area or turn off a filter."
              actionLabel="Clear filters"
              onAction={clearFilters}
            />
          )
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  toggles: { flexDirection: 'row', alignItems: 'center', gap: 4, paddingLeft: 16, paddingRight: 8 },
  count: { flex: 1 },
});
