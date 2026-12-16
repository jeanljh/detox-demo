import React, { useEffect, useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { Product } from '../../shared/apiTypes';
import { TestIDs } from '../../shared/testIDs';
import { api } from '../api/endpoints';
import { HttpError } from '../api/errors';
import { Button } from '../components/Button';
import { Skeleton } from '../components/Skeleton';
import { EmptyState, ErrorState } from '../components/StateViews';
import type { RootStackParamList } from '../navigation/types';
import { useCartStore } from '../store/cartStore';
import { useToastStore } from '../store/toastStore';
import { useTheme } from '../theme/theme';
import { formatPrice } from '../utils/format';

const ids = TestIDs.product;
type Props = NativeStackScreenProps<RootStackParamList, 'Product'>;

export function ProductScreen({ route }: Props) {
  const t = useTheme();
  const { id } = route.params;
  const add = useCartStore(s => s.add);
  const toast = useToastStore(s => s.show);
  const [product, setProduct] = useState<Product>();
  const [state, setState] = useState<'loading' | 'ready' | 'notFound' | 'error'>('loading');

  const load = React.useCallback(() => {
    setState('loading');
    api.product(id).then(
      p => {
        setProduct(p);
        setState('ready');
      },
      e => setState(e instanceof HttpError && e.status === 404 ? 'notFound' : 'error'),
    );
  }, [id]);

  useEffect(load, [load]);

  if (state === 'loading') {
    return <Skeleton testID={ids.skeleton} rows={2} />;
  }
  if (state === 'notFound') {
    return <EmptyState testID={ids.notFound} message="This product no longer exists." />;
  }
  if (state === 'error' || !product) {
    return (
      <ErrorState
        testID={ids.errorState}
        retryTestID={ids.retry}
        message="Could not load this product."
        onRetry={load}
      />
    );
  }

  const soldOut = product.stock === 0;
  return (
    <ScrollView
      testID={ids.screen}
      style={{ backgroundColor: t.background }}
      contentContainerStyle={styles.content}>
      <Text testID={ids.name} accessibilityRole="header" style={[styles.name, { color: t.text }]}>
        {product.name}
      </Text>
      <Text testID={ids.price} style={[styles.price, { color: t.primary }]}>
        {formatPrice(product.priceCents)}
      </Text>
      <Text testID={ids.stock} style={{ color: soldOut ? t.danger : t.success }}>
        {soldOut ? 'Out of stock' : `${product.stock} in stock`}
      </Text>
      <Text testID={ids.description} style={[styles.desc, { color: t.text }]}>
        {product.description}
      </Text>
      <View style={styles.cta}>
        <Button
          testID={ids.addToCart}
          title={soldOut ? 'Out of stock' : 'Add to cart'}
          disabled={soldOut}
          onPress={() => {
            add(product);
            toast(`${product.name} added to cart`);
          }}
        />
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  content: { padding: 20, gap: 8 },
  name: { fontSize: 26, fontWeight: '800' },
  price: { fontSize: 22, fontWeight: '700' },
  desc: { fontSize: 16, lineHeight: 22, marginTop: 12 },
  cta: { marginTop: 24 },
});
