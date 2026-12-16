import React, { useEffect } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { TestIDs } from '../../shared/testIDs';
import { CartScreen } from '../screens/CartScreen';
import { CatalogScreen } from '../screens/CatalogScreen';
import { CheckoutScreen } from '../screens/CheckoutScreen';
import { ConfirmationScreen } from '../screens/ConfirmationScreen';
import { LoginScreen } from '../screens/LoginScreen';
import { OrderDetailScreen } from '../screens/OrderDetailScreen';
import { OrdersScreen } from '../screens/OrdersScreen';
import { ProductScreen } from '../screens/ProductScreen';
import { SettingsScreen } from '../screens/SettingsScreen';
import { useAuthStore } from '../store/authStore';
import { selectItemCount, useCartStore } from '../store/cartStore';
import { useTheme } from '../theme/theme';
import { replayPendingDeepLink } from './linking';
import type { RootStackParamList, TabParamList } from './types';

const Stack = createNativeStackNavigator<RootStackParamList>();
const Tab = createBottomTabNavigator<TabParamList>();

const GLYPHS: Record<keyof TabParamList, string> = {
  Catalog: '🛍',
  Cart: '🛒',
  Orders: '📦',
  Settings: '⚙',
};

function CartIcon() {
  const count = useCartStore(selectItemCount);
  return (
    <View>
      <Text style={styles.glyph}>{GLYPHS.Cart}</Text>
      {count > 0 ? (
        <View
          testID={TestIDs.tabs.cartBadge}
          accessibilityLabel={`${count} items in cart`}
          style={styles.badge}>
          <Text style={styles.badgeText}>{count}</Text>
        </View>
      ) : null}
    </View>
  );
}

function TabIcon({ name }: { name: keyof TabParamList }) {
  return name === 'Cart' ? <CartIcon /> : <Text style={styles.glyph}>{GLYPHS[name]}</Text>;
}

const renderTabIcon = (name: keyof TabParamList) => () => <TabIcon name={name} />;

function MainTabs() {
  const t = useTheme();
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        tabBarActiveTintColor: t.primary,
        tabBarStyle: { backgroundColor: t.surface },
        headerStyle: { backgroundColor: t.surface },
        headerTintColor: t.text,
        tabBarIcon: renderTabIcon(route.name),
      })}>
      <Tab.Screen
        name="Catalog"
        component={CatalogScreen}
        options={{ tabBarButtonTestID: TestIDs.tabs.catalog }}
      />
      <Tab.Screen name="Cart" component={CartScreen} options={{ tabBarButtonTestID: TestIDs.tabs.cart }} />
      <Tab.Screen
        name="Orders"
        component={OrdersScreen}
        options={{ tabBarButtonTestID: TestIDs.tabs.orders }}
      />
      <Tab.Screen
        name="Settings"
        component={SettingsScreen}
        options={{ tabBarButtonTestID: TestIDs.tabs.settings }}
      />
    </Tab.Navigator>
  );
}

export function RootNavigator() {
  const t = useTheme();
  const signedIn = useAuthStore(s => !!s.token);

  useEffect(() => {
    if (!signedIn) {
      return undefined;
    }
    // Wait for the signed-in stack to mount.
    const h = setTimeout(replayPendingDeepLink, 0);
    return () => clearTimeout(h);
  }, [signedIn]);

  return (
    <Stack.Navigator
      screenOptions={{
        headerStyle: { backgroundColor: t.surface },
        headerTintColor: t.text,
        contentStyle: { backgroundColor: t.background },
        // Detox finds the iOS back button by this label.
        headerBackTitle: 'Back',
      }}>
      {signedIn ? (
        <>
          <Stack.Screen name="Main" component={MainTabs} options={{ headerShown: false }} />
          <Stack.Screen name="Product" component={ProductScreen} options={{ title: 'Product' }} />
          <Stack.Screen name="Checkout" component={CheckoutScreen} options={{ title: 'Checkout' }} />
          <Stack.Screen
            name="Confirmation"
            component={ConfirmationScreen}
            options={{ title: 'Confirmed', headerBackVisible: false, gestureEnabled: false }}
          />
          <Stack.Screen name="OrderDetail" component={OrderDetailScreen} options={{ title: 'Order' }} />
        </>
      ) : (
        <Stack.Screen name="Login" component={LoginScreen} options={{ headerShown: false }} />
      )}
    </Stack.Navigator>
  );
}

const styles = StyleSheet.create({
  glyph: { fontSize: 20 },
  badge: {
    position: 'absolute',
    right: -10,
    top: -4,
    minWidth: 18,
    height: 18,
    borderRadius: 9,
    backgroundColor: '#C62828',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 4,
  },
  badgeText: { color: '#fff', fontSize: 11, fontWeight: '700' },
});
