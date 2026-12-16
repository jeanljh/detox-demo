import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import type { Category, Product } from '../../shared/apiTypes';
import { TestIDs } from '../../shared/testIDs';
import { api } from '../api/endpoints';
import { isConnectivityError } from '../api/errors';
import { isEnabled } from '../config/env';
import { ProductCard } from '../components/ProductCard';
import { Skeleton } from '../components/Skeleton';
import { EmptyState, ErrorState } from '../components/StateViews';
import { useCartStore } from '../store/cartStore';
import { useToastStore } from '../store/toastStore';
import { useTheme } from '../theme/theme';

const ids = TestIDs.catalog;
const PAGE_SIZE = 10;
const SEARCH_DEBOUNCE_MS = 300;

type Status = 'loading' | 'ready' | 'error' | 'refreshing';

export function CatalogScreen() {
  const t = useTheme();
  const navigation = useNavigation();
  const addToCart = useCartStore(s => s.add);
  const toast = useToastStore(s => s.show);

  const [categories, setCategories] = useState<Category[]>([]);
  const [categoryId, setCategoryId] = useState<string | undefined>();
  const [search, setSearch] = useState('');
  const [query, setQuery] = useState('');
  const [items, setItems] = useState<Product[]>([]);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [status, setStatus] = useState<Status>('loading');
  const [error, setError] = useState('');
  const [loadingMore, setLoadingMore] = useState(false);
  const requestSeq = useRef(0);
  // onEndReached can fire twice before a re-render.
  const loadingMoreRef = useRef(false);
  const lastPageRef = useRef(1);

  useEffect(() => {
    const h = setTimeout(() => setQuery(search.trim()), SEARCH_DEBOUNCE_MS);
    return () => clearTimeout(h);
  }, [search]);

  useEffect(() => {
    api.categories().then(setCategories, () => setCategories([]));
  }, []);

  const load = useCallback(
    async (mode: 'initial' | 'refresh') => {
      const seq = ++requestSeq.current;
      setStatus(mode === 'refresh' ? 'refreshing' : 'loading');
      try {
        const res = await api.products({ query, categoryId, page: 1, pageSize: PAGE_SIZE });
        if (seq !== requestSeq.current) {
          return; // A newer request superseded this one.
        }
        setItems(res.items);
        lastPageRef.current = 1;
        setPage(1);
        setTotalPages(res.totalPages);
        setStatus('ready');
      } catch (e) {
        if (seq !== requestSeq.current) {
          return;
        }
        setError(
          isConnectivityError(e) ? 'You appear to be offline.' : 'We could not load products right now.',
        );
        setStatus('error');
      }
    },
    [query, categoryId],
  );

  useEffect(() => {
    load('initial');
  }, [load]);

  const loadMore = async () => {
    if (loadingMoreRef.current || status !== 'ready' || lastPageRef.current >= totalPages) {
      return;
    }
    const seq = requestSeq.current;
    loadingMoreRef.current = true;
    setLoadingMore(true);
    try {
      const res = await api.products({
        query,
        categoryId,
        page: lastPageRef.current + 1,
        pageSize: PAGE_SIZE,
      });
      if (seq !== requestSeq.current) {
        return;
      }
      setItems(prev => [...prev, ...res.items]);
      lastPageRef.current = res.page;
      setPage(res.page);
      setTotalPages(res.totalPages);
    } catch {
      toast('Could not load more products');
    } finally {
      loadingMoreRef.current = false;
      setLoadingMore(false);
    }
  };

  const onAdd = useCallback(
    (p: Product) => {
      addToCart(p);
      toast(`${p.name} added to cart`);
    },
    [addToCart, toast],
  );

  const renderBody = () => {
    if (status === 'loading') {
      return <Skeleton testID={ids.skeleton} />;
    }
    if (status === 'error') {
      return (
        <ErrorState
          testID={ids.errorState}
          retryTestID={ids.retry}
          message={error}
          onRetry={() => load('initial')}
        />
      );
    }
    return (
      <FlatList
        testID={ids.list}
        data={items}
        keyExtractor={p => p.id}
        renderItem={({ item }) => (
          <ProductCard
            product={item}
            onOpen={() => navigation.navigate('Product', { id: item.id })}
            onAdd={() => onAdd(item)}
          />
        )}
        onEndReached={loadMore}
        onEndReachedThreshold={0.4}
        refreshControl={
          <RefreshControl refreshing={status === 'refreshing'} onRefresh={() => load('refresh')} />
        }
        ListEmptyComponent={<EmptyState testID={ids.emptyState} message="No products match your search." />}
        ListFooterComponent={
          loadingMore ? (
            <ActivityIndicator testID={ids.loadingMore} style={styles.footer} />
          ) : items.length > 0 && page >= totalPages ? (
            <Text testID={ids.endOfList} style={[styles.footer, styles.end, { color: t.muted }]}>
              You have reached the end
            </Text>
          ) : undefined
        }
      />
    );
  };

  return (
    <View testID={ids.screen} style={[styles.flex, { backgroundColor: t.background }]}>
      {isEnabled('promoBanner') ? (
        <View testID={TestIDs.app.promoBanner} style={[styles.promo, { backgroundColor: t.primary }]}>
          <Text style={[styles.promoText, { color: t.onPrimary }]}>Free shipping this week!</Text>
        </View>
      ) : null}
      <View style={styles.searchRow}>
        <TextInput
          testID={ids.search}
          accessibilityLabel="Search products"
          placeholder="Search products"
          placeholderTextColor={t.muted}
          value={search}
          onChangeText={setSearch}
          autoCorrect={false}
          returnKeyType="search"
          style={[styles.search, { color: t.text, backgroundColor: t.surface, borderColor: t.border }]}
        />
        {search ? (
          <Pressable
            testID={ids.clearSearch}
            accessibilityRole="button"
            accessibilityLabel="Clear search"
            onPress={() => setSearch('')}
            style={styles.clear}>
            <Text style={{ color: t.primary }}>Clear</Text>
          </Pressable>
        ) : null}
      </View>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.chips}
        style={styles.chipsBar}>
        {[{ id: 'all', name: 'All' }, ...categories].map(c => {
          const selected = (categoryId ?? 'all') === c.id;
          return (
            <Pressable
              key={c.id}
              testID={ids.categoryChip(c.id)}
              accessibilityRole="button"
              accessibilityState={{ selected }}
              onPress={() => setCategoryId(c.id === 'all' ? undefined : c.id)}
              style={[
                styles.chip,
                { borderColor: t.border, backgroundColor: selected ? t.primary : t.surface },
              ]}>
              <Text style={{ color: selected ? t.onPrimary : t.text }}>{c.name}</Text>
            </Pressable>
          );
        })}
      </ScrollView>
      {renderBody()}
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  promo: { padding: 10, alignItems: 'center' },
  promoText: { fontWeight: '700' },
  searchRow: { flexDirection: 'row', alignItems: 'center', padding: 16, paddingBottom: 8 },
  search: { flex: 1, borderWidth: 1, borderRadius: 10, paddingHorizontal: 12, minHeight: 44 },
  clear: { paddingHorizontal: 12, paddingVertical: 10 },
  chipsBar: { flexGrow: 0 },
  chips: { paddingHorizontal: 16, gap: 8, paddingBottom: 8 },
  chip: { borderWidth: 1, borderRadius: 16, paddingHorizontal: 14, paddingVertical: 6 },
  footer: { padding: 16 },
  end: { textAlign: 'center' },
});
