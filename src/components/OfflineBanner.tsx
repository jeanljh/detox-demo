import React, { useEffect, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { TestIDs } from '../../shared/testIDs';
import { connectivity } from '../api/connectivity';

export function OfflineBanner() {
  const [online, setOnline] = useState(connectivity.isOnline());
  useEffect(() => connectivity.subscribe(setOnline), []);
  if (online) {
    return null;
  }
  return (
    <View testID={TestIDs.app.offlineBanner} style={styles.banner} accessibilityRole="alert">
      <Text style={styles.text}>You are offline. Some data may be out of date.</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  banner: { backgroundColor: '#B71C1C', paddingVertical: 8, paddingHorizontal: 12 },
  text: { color: '#fff', textAlign: 'center', fontWeight: '600' },
});
