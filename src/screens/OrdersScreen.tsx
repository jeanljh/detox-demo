import React, { useCallback, useState } from 'react';
import { FlatList, Pressable, RefreshControl, StyleSheet, Text, View } from 'react-native';
import { useFocusEffect, useNavigation } from '@react-navigation/native';
import type { Order } from '../../shared/apiTypes';
import { TestIDs } from '../../shared/testIDs';
import { api } from '../api/endpoints';
import { EmptyState, ErrorState } from '../components/StateViews';
import { useTheme } from '../theme/theme';
import { formatPrice } from '../utils/format';

const ids = TestIDs.orders;

export function OrdersScreen() {
  const t = useTheme();
  const navigation = useNavigation();
  const [orders, setOrders] = useState<Order[]>([]);
  const [state, setState] = useState<'loading' | 'ready' | 'error'>('loading');

  const load = useCallback(() => {
    api.orders().then(
      o => {
        setOrders(o);
        setState('ready');
      },
      () => setState('error'),
    );
  }, []);

  useFocusEffect(load);

  if (state === 'error') {
    return (
      <ErrorState
        testID={ids.errorState}
        retryTestID={ids.retry}
        message="Could not load your orders."
        onRetry={load}
      />
    );
  }

  return (
    <View testID={ids.screen} style={[styles.flex, { backgroundColor: t.background }]}>
      <FlatList
        testID={ids.list}
        data={orders}
        keyExtractor={o => o.id}
        refreshControl={<RefreshControl refreshing={state === 'loading'} onRefresh={load} />}
        ListEmptyComponent={
          state === 'ready' ? <EmptyState testID={ids.empty} message="No orders yet." /> : undefined
        }
        renderItem={({ item }) => (
          <Pressable
            testID={ids.item(item.id)}
            accessibilityRole="button"
            onPress={() => navigation.navigate('OrderDetail', { id: item.id })}
            style={[styles.row, { backgroundColor: t.surface, borderColor: t.border }]}>
            <Text style={[styles.id, { color: t.text }]}>{item.id}</Text>
            <Text style={{ color: t.muted }}>
              {item.status} · {formatPrice(item.totalCents)}
            </Text>
          </Pressable>
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  row: { margin: 12, marginBottom: 0, padding: 14, borderRadius: 12, borderWidth: StyleSheet.hairlineWidth },
  id: { fontWeight: '700', fontSize: 16 },
});
