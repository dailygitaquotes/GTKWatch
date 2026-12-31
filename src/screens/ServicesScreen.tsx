import { Ionicons } from '@expo/vector-icons';
import { useMemo, useState } from 'react';
import { FlatList, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { ChipBar, LocalityBar } from '../components/ChipBar';
import { EmptyState } from '../components/EmptyState';
import { ScreenHeader } from '../components/ScreenHeader';
import { ServiceCard } from '../components/ServiceCard';
import { useApp } from '../context/AppContext';
import { services } from '../data';
import { colors, radius } from '../theme';
import { SERVICE_CATEGORIES } from '../types';
import type { ServiceCategory } from '../types';
import { listStyles } from './listStyles';

type Filter = 'All' | ServiceCategory;
const FILTERS: Filter[] = ['All', ...SERVICE_CATEGORIES];

export function ServicesScreen() {
  const { locality, setLocality, isBookmarked, bookmarkCount } = useApp();
  const [filter, setFilter] = useState<Filter>('All');
  const [query, setQuery] = useState('');
  const [savedOnly, setSavedOnly] = useState(false);

  const results = useMemo(() => {
    // Every word must match somewhere, so "plumber tadong" works.
    const words = query.toLowerCase().split(/\s+/).filter(Boolean);
    return services.filter((s) => {
      const text = `${s.name} ${s.trade} ${s.category} ${s.locality} ${s.note}`.toLowerCase();
      return (
        (filter === 'All' || s.category === filter) &&
        (locality === 'All' || s.locality === locality) &&
        (!savedOnly || isBookmarked('service', s.id)) &&
        words.every((w) => text.includes(w))
      );
    });
  }, [filter, locality, query, savedOnly, isBookmarked]);

  const clearFilters = () => {
    setFilter('All');
    setLocality('All');
    setQuery('');
    setSavedOnly(false);
  };

  return (
    <View style={listStyles.screen}>
      <ScreenHeader
        title="Services"
        subtitle="Find help near you"
        saved={{ count: bookmarkCount('service'), on: savedOnly, onToggle: () => setSavedOnly((v) => !v) }}
      />
      <View style={styles.search}>
        <Ionicons name="search" size={18} color={colors.textMuted} />
        <TextInput
          accessibilityLabel="Search services"
          value={query}
          onChangeText={setQuery}
          placeholder="Search a name, trade or area"
          placeholderTextColor={colors.textMuted}
          autoCorrect={false}
          returnKeyType="search"
          style={styles.input}
        />
        {query ? (
          <Pressable accessibilityRole="button" accessibilityLabel="Clear search" hitSlop={10} onPress={() => setQuery('')}>
            <Ionicons name="close-circle" size={19} color={colors.textMuted} />
          </Pressable>
        ) : null}
      </View>
      <ChipBar options={FILTERS} value={filter} onChange={setFilter} />
      <LocalityBar />
      <FlatList
        data={results}
        keyExtractor={(s) => s.id}
        renderItem={({ item }) => <ServiceCard service={item} />}
        style={listStyles.list}
        contentContainerStyle={listStyles.content}
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="on-drag"
        ListHeaderComponent={
          results.length ? (
            <Text style={listStyles.count}>
              {results.length} {results.length === 1 ? 'listing' : 'listings'}
            </Text>
          ) : undefined
        }
        ListEmptyComponent={
          savedOnly && bookmarkCount('service') === 0 ? (
            <EmptyState
              title="No saved services yet"
              message="Tap the bookmark on any card to keep it here."
              actionLabel="Browse services"
              onAction={clearFilters}
            />
          ) : (
            <EmptyState
              title="No matches"
              message="Try another word, trade or area."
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
  search: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginHorizontal: 16,
    marginBottom: 5,
    minHeight: 46,
    paddingHorizontal: 14,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: '#CBD5E1',
    backgroundColor: colors.card,
  },
  input: { flex: 1, fontSize: 16, color: colors.slate, paddingVertical: 10 },
});
