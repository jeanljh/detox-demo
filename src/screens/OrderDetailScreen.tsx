import React, { useCallback, useEffect, useState } from 'react';
import { ScrollView, StyleSheet, Text } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { Order } from '../../shared/apiTypes';
import { TestIDs } from '../../shared/testIDs';
import { api } from '../api/endpoints';
import { HttpError } from '../api/errors';
import { Skeleton } from '../components/Skeleton';
import { EmptyState, ErrorState } from '../components/StateViews';
import type { RootStackParamList } from '../navigation/types';
import { useTheme } from '../theme/theme';
import { formatPrice } from '../utils/format';

const ids = TestIDs.orders;
type Props = NativeStackScreenProps<RootStackParamList, 'OrderDetail'>;

export function OrderDetailScreen({ route }: Props) {
  const t = useTheme();
  const { id } = route.params;
  const [order, setOrder] = useState<Order>();
  const [state, setState] = useState<'loading' | 'ready' | 'notFound' | 'error'>('loading');

  const load = useCallback(() => {
    setState('loading');
    api.order(id).then(
      o => {
        setOrder(o);
        setState('ready');
      },
      e => setState(e instanceof HttpError && e.status === 404 ? 'notFound' : 'error'),
    );
  }, [id]);

  useEffect(load, [load]);

  if (state === 'loading') {
    return <Skeleton testID={ids.detailSkeleton} rows={2} />;
  }
  if (state === 'notFound') {
    return <EmptyState testID={ids.detailNotFound} message="Order not found." />;
  }
  if (state === 'error' || !order) {
    return (
      <ErrorState
        testID={ids.detailErrorState}
        retryTestID={ids.detailRetry}
        message="Could not load this order."
        onRetry={load}
      />
    );
  }
  return (
    <ScrollView
      testID={ids.detailScreen}
      contentContainerStyle={styles.content}
      style={{ backgroundColor: t.background }}>
      <Text accessibilityRole="header" style={[styles.title, { color: t.text }]}>
        {order.id}
      </Text>
      <Text testID={ids.detailStatus} style={{ color: t.primary }}>
        {order.status}
      </Text>
      {order.lines.map(l => (
        <Text key={l.productId} style={{ color: t.text }}>
          {l.quantity} × {l.name}
        </Text>
      ))}
      <Text testID={ids.detailTotal} style={[styles.total, { color: t.text }]}>
        Total: {formatPrice(order.totalCents)}
      </Text>
      <Text style={{ color: t.muted }}>Card ending {order.cardLast4}</Text>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  content: { padding: 20, gap: 8 },
  title: { fontSize: 22, fontWeight: '800' },
  total: { fontSize: 18, fontWeight: '700', marginTop: 8 },
});
