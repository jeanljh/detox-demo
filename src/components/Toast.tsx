import React from 'react';
import { Pressable, StyleSheet, Text } from 'react-native';
import { TestIDs } from '../../shared/testIDs';
import { useToastStore } from '../store/toastStore';

export function Toast() {
  const { message, hide } = useToastStore();
  if (!message) {
    return null;
  }
  return (
    <Pressable
      testID={TestIDs.app.toast}
      accessibilityLiveRegion="polite"
      onPress={hide}
      style={styles.toast}>
      <Text testID={TestIDs.app.toastText} style={styles.text}>
        {message}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  toast: {
    position: 'absolute',
    bottom: 96,
    left: 24,
    right: 24,
    backgroundColor: '#222',
    borderRadius: 10,
    padding: 14,
    elevation: 6,
  },
  text: { color: '#fff', textAlign: 'center', fontSize: 15 },
});
