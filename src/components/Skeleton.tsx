import React, { useEffect, useRef } from 'react';
import { Animated, StyleSheet, View } from 'react-native';
import { env } from '../config/env';
import { useTheme } from '../theme/theme';

// A looping animation never lets Detox go idle, so tests turn it off.
export function Skeleton({ testID, rows = 4 }: { testID: string; rows?: number }) {
  const t = useTheme();
  const opacity = useRef(new Animated.Value(0.4)).current;

  useEffect(() => {
    if (env.disableAnimations) {
      return;
    }
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(opacity, { toValue: 1, duration: 600, useNativeDriver: true }),
        Animated.timing(opacity, { toValue: 0.4, duration: 600, useNativeDriver: true }),
      ]),
    );
    loop.start();
    return () => loop.stop();
  }, [opacity]);

  return (
    <View testID={testID} accessibilityLabel="Loading" style={styles.container}>
      {Array.from({ length: rows }, (_, i) => (
        <Animated.View key={i} style={[styles.row, { opacity, backgroundColor: t.border }]} />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { padding: 16, gap: 12 },
  row: { height: 72, borderRadius: 10 },
});
