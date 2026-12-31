import { useMemo, useState } from 'react';
import { FlatList, View } from 'react-native';
import { BusinessCard } from '../components/BusinessCard';
import { ChipBar, LocalityBar } from '../components/ChipBar';
import { EmptyState } from '../components/EmptyState';
import { ScreenHeader } from '../components/ScreenHeader';
import { useApp } from '../context/AppContext';
import { businesses } from '../data';
import { BUSINESS_CATEGORIES } from '../types';
import type { BusinessCategory } from '../types';
import { listStyles } from './listStyles';

type Filter = 'All' | BusinessCategory;
const FILTERS: Filter[] = ['All', ...BUSINESS_CATEGORIES];

export function EntrepreneursScreen() {
  const { locality, setLocality, isBookmarked, bookmarkCount } = useApp();
  const [filter, setFilter] = useState<Filter>('All');
  const [savedOnly, setSavedOnly] = useState(false);

  const results = useMemo(
    () =>
      businesses.filter(
        (b) =>
          (filter === 'All' || b.category === filter) &&
          (locality === 'All' || b.locality === locality) &&
          (!savedOnly || isBookmarked('business', b.id)),
      ),
    [filter, locality, savedOnly, isBookmarked],
  );

  const clearFilters = () => {
    setFilter('All');
    setLocality('All');
    setSavedOnly(false);
  };

  return (
    <View style={listStyles.screen}>
      <ScreenHeader
        title="Local"
        subtitle="Small businesses in Gangtok"
        saved={{ count: bookmarkCount('business'), on: savedOnly, onToggle: () => setSavedOnly((v) => !v) }}
      />
      <ChipBar options={FILTERS} value={filter} onChange={setFilter} />
      <LocalityBar />
      <FlatList
        data={results}
        keyExtractor={(b) => b.id}
        renderItem={({ item }) => <BusinessCard business={item} />}
        style={listStyles.list}
        contentContainerStyle={listStyles.content}
        ListEmptyComponent={
          savedOnly && bookmarkCount('business') === 0 ? (
            <EmptyState
              title="No saved businesses yet"
              message="Tap the bookmark on any card to keep it here."
              actionLabel="Browse businesses"
              onAction={clearFilters}
            />
          ) : (
            <EmptyState
              title="No matches"
              message="Try another area or category."
              actionLabel="Clear filters"
              onAction={clearFilters}
            />
          )
        }
      />
    </View>
  );
}
