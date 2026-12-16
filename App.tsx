import React, { useEffect, useState } from 'react';
import { ActivityIndicator, StatusBar, StyleSheet, View } from 'react-native';
import { DarkTheme, DefaultTheme, NavigationContainer } from '@react-navigation/native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { bootstrap } from './src/bootstrap';
import { OfflineBanner } from './src/components/OfflineBanner';
import { Toast } from './src/components/Toast';
import { linking, navigationRef } from './src/navigation/linking';
import { RootNavigator } from './src/navigation/RootNavigator';
import { useSettingsStore } from './src/store/settingsStore';

export default function App() {
  const [ready, setReady] = useState(false);
  const darkMode = useSettingsStore(s => s.darkMode);

  useEffect(() => {
    bootstrap().finally(() => setReady(true));
  }, []);

  if (!ready) {
    return (
      <View style={styles.splash}>
        <ActivityIndicator size="large" />
      </View>
    );
  }

  return (
    <SafeAreaProvider>
      <StatusBar barStyle={darkMode ? 'light-content' : 'dark-content'} />
      <NavigationContainer ref={navigationRef} linking={linking} theme={darkMode ? DarkTheme : DefaultTheme}>
        <View style={styles.flex}>
          <OfflineBanner />
          <RootNavigator />
          <Toast />
        </View>
      </NavigationContainer>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  splash: { flex: 1, alignItems: 'center', justifyContent: 'center' },
});
