import React from 'react';
import { StyleSheet, Switch, Text, View } from 'react-native';
import { TestIDs } from '../../shared/testIDs';
import { Button } from '../components/Button';
import { env } from '../config/env';
import { useAuthStore } from '../store/authStore';
import { useCartStore } from '../store/cartStore';
import { useSettingsStore } from '../store/settingsStore';
import { useTheme } from '../theme/theme';

const ids = TestIDs.settings;

export function SettingsScreen() {
  const t = useTheme();
  const user = useAuthStore(s => s.user);
  const signOut = useAuthStore(s => s.signOut);
  const clearCart = useCartStore(s => s.clear);
  const { darkMode, setDarkMode } = useSettingsStore();

  return (
    <View
      testID={ids.screen}
      // Without this, a screenshot of the view shows only its background.
      collapsable={false}
      style={[styles.container, { backgroundColor: t.background }]}>
      <Text style={{ color: t.muted }}>Signed in as</Text>
      <Text testID={ids.userEmail} style={[styles.email, { color: t.text }]}>
        {user?.email}
      </Text>
      <View style={styles.row}>
        <Text style={[styles.rowLabel, { color: t.text }]}>Dark mode</Text>
        <Switch
          testID={ids.darkMode}
          accessibilityLabel="Dark mode"
          value={darkMode}
          onValueChange={setDarkMode}
        />
      </View>
      <Button
        testID={ids.logout}
        title="Sign out"
        variant="danger"
        onPress={() => {
          clearCart();
          signOut();
        }}
      />
      <Text testID={ids.version} style={[styles.version, { color: t.muted }]}>
        Version {env.appVersion}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20, gap: 12 },
  email: { fontSize: 18, fontWeight: '700', marginBottom: 12 },
  row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: 8 },
  rowLabel: { fontSize: 16 },
  version: { marginTop: 'auto', textAlign: 'center' },
});
