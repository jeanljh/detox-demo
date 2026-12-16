import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import type { Product } from '../../shared/apiTypes';
import { TestIDs } from '../../shared/testIDs';
import { useTheme } from '../theme/theme';
import { formatPrice } from '../utils/format';
import { Button } from './Button';

interface Props {
  product: Product;
  onOpen: () => void;
  onAdd: () => void;
}

export const ProductCard = React.memo(function ProductCardView({ product, onOpen, onAdd }: Props) {
  const t = useTheme();
  const soldOut = product.stock === 0;
  return (
    <Pressable
      testID={TestIDs.catalog.productCard(product.id)}
      accessibilityRole="button"
      accessibilityLabel={`${product.name}, ${formatPrice(product.priceCents)}`}
      onPress={onOpen}
      style={[styles.card, { backgroundColor: t.surface, borderColor: t.border }]}>
      <View style={styles.info}>
        <Text testID={TestIDs.catalog.productName(product.id)} style={[styles.name, { color: t.text }]}>
          {product.name}
        </Text>
        <Text testID={TestIDs.catalog.productPrice(product.id)} style={{ color: t.muted }}>
          {formatPrice(product.priceCents)}
        </Text>
      </View>
      <Button
        compact
        testID={TestIDs.catalog.addToCart(product.id)}
        title={soldOut ? 'Sold out' : 'Add'}
        disabled={soldOut}
        onPress={onAdd}
      />
    </Pressable>
  );
});

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 14,
    marginHorizontal: 16,
    marginVertical: 6,
    borderRadius: 12,
    borderWidth: StyleSheet.hairlineWidth,
  },
  info: { flex: 1, gap: 4 },
  name: { fontSize: 16, fontWeight: '600' },
});
