import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { TestIDs } from '../../shared/testIDs';
import { Button } from '../components/Button';
import type { RootStackParamList } from '../navigation/types';
import { useTheme } from '../theme/theme';

type Props = NativeStackScreenProps<RootStackParamList, 'Confirmation'>;

export function ConfirmationScreen({ route, navigation }: Props) {
  const t = useTheme();
  return (
    <View testID={TestIDs.confirmation.screen} style={[styles.container, { backgroundColor: t.background }]}>
      <Text accessibilityRole="header" style={[styles.title, { color: t.success }]}>
        Order placed!
      </Text>
      <Text style={{ color: t.muted }}>Your order number is</Text>
      <Text testID={TestIDs.confirmation.orderId} selectable style={[styles.id, { color: t.text }]}>
        {route.params.orderId}
      </Text>
      <Button
        testID={TestIDs.confirmation.done}
        title="Continue shopping"
        onPress={() => navigation.navigate('Main', { screen: 'Catalog' })}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 24, justifyContent: 'center', gap: 12 },
  title: { fontSize: 28, fontWeight: '800' },
  id: { fontSize: 20, fontWeight: '700', marginBottom: 24 },
});
