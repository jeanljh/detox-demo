import React from 'react';
import { FlatList, StyleSheet, Text, View } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { TestIDs } from '../../shared/testIDs';
import { Button } from '../components/Button';
import { EmptyState } from '../components/StateViews';
import { selectSubtotalCents, useCartStore } from '../store/cartStore';
import { useTheme } from '../theme/theme';
import { formatPrice } from '../utils/format';

const ids = TestIDs.cart;

export function CartScreen() {
  const t = useTheme();
  const navigation = useNavigation();
  const { lines, increment, decrement, remove } = useCartStore();
  const subtotal = useCartStore(selectSubtotalCents);

  if (lines.length === 0) {
    return (
      <View testID={ids.screen} style={[styles.flex, { backgroundColor: t.background }]}>
        <EmptyState testID={ids.empty} message="Your cart is empty." />
      </View>
    );
  }

  return (
    <View testID={ids.screen} style={[styles.flex, { backgroundColor: t.background }]}>
      <FlatList
        testID={ids.list}
        data={lines}
        keyExtractor={l => l.productId}
        renderItem={({ item }) => (
          <View
            testID={ids.item(item.productId)}
            style={[styles.row, { backgroundColor: t.surface, borderColor: t.border }]}>
            <View style={styles.flex}>
              <Text style={[styles.name, { color: t.text }]}>{item.name}</Text>
              <Text style={{ color: t.muted }}>{formatPrice(item.priceCents)} each</Text>
            </View>
            <View style={styles.stepper}>
              <Button
                compact
                variant="secondary"
                testID={ids.decrement(item.productId)}
                title="−"
                onPress={() => decrement(item.productId)}
              />
              <Text
                testID={ids.itemQty(item.productId)}
                accessibilityLabel={`Quantity ${item.quantity}`}
                style={[styles.qty, { color: t.text }]}>
                {item.quantity}
              </Text>
              <Button
                compact
                variant="secondary"
                testID={ids.increment(item.productId)}
                title="+"
                disabled={item.quantity >= item.stock}
                onPress={() => increment(item.productId)}
              />
              <Button
                compact
                variant="danger"
                testID={ids.remove(item.productId)}
                title="Remove"
                onPress={() => remove(item.productId)}
              />
            </View>
          </View>
        )}
      />
      <View style={[styles.footer, { borderColor: t.border, backgroundColor: t.surface }]}>
        <Text testID={ids.subtotal} style={[styles.subtotal, { color: t.text }]}>
          Subtotal: {formatPrice(subtotal)}
        </Text>
        <Button testID={ids.checkout} title="Checkout" onPress={() => navigation.navigate('Checkout')} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  row: {
    margin: 12,
    marginBottom: 0,
    padding: 12,
    borderRadius: 12,
    borderWidth: StyleSheet.hairlineWidth,
    gap: 10,
  },
  name: { fontSize: 16, fontWeight: '600' },
  stepper: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  qty: { minWidth: 28, textAlign: 'center', fontSize: 16, fontWeight: '700' },
  footer: { padding: 16, gap: 12, borderTopWidth: StyleSheet.hairlineWidth },
  subtotal: { fontSize: 18, fontWeight: '700' },
});
