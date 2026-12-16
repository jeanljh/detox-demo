import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useTheme } from '../theme/theme';
import { Button } from './Button';

export function EmptyState({ testID, message }: { testID: string; message: string }) {
  const t = useTheme();
  return (
    <View testID={testID} style={styles.center}>
      <Text style={[styles.text, { color: t.muted }]}>{message}</Text>
    </View>
  );
}

export function ErrorState({
  testID,
  retryTestID,
  message,
  onRetry,
}: {
  testID: string;
  retryTestID: string;
  message: string;
  onRetry: () => void;
}) {
  const t = useTheme();
  return (
    <View testID={testID} style={styles.center}>
      <Text style={[styles.text, { color: t.danger }]}>{message}</Text>
      <Button testID={retryTestID} title="Try again" onPress={onRetry} variant="secondary" />
    </View>
  );
}

const styles = StyleSheet.create({
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 24, gap: 16 },
  text: { fontSize: 16, textAlign: 'center' },
});
