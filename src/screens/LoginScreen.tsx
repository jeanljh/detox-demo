import React, { useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { TestIDs } from '../../shared/testIDs';
import { api } from '../api/endpoints';
import { HttpError, isConnectivityError } from '../api/errors';
import { Button } from '../components/Button';
import { env } from '../config/env';
import { TextField } from '../components/TextField';
import { useAuthStore } from '../store/authStore';
import { useTheme } from '../theme/theme';
import { isValidEmail } from '../utils/validation';

const ids = TestIDs.login;

export function LoginScreen() {
  const t = useTheme();
  const signIn = useAuthStore(s => s.signIn);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errors, setErrors] = useState<{ email?: string; password?: string; form?: string }>({});
  const [loading, setLoading] = useState(false);

  const submit = async () => {
    const next: typeof errors = {};
    if (!isValidEmail(email)) {
      next.email = 'Enter a valid email address';
    }
    if (password.length < 6) {
      next.password = 'Password must be at least 6 characters';
    }
    setErrors(next);
    if (Object.keys(next).length) {
      return;
    }
    setLoading(true);
    try {
      const { token, user } = await api.login(email.trim(), password);
      signIn(token, user);
    } catch (e) {
      let form = 'Something went wrong. Please try again.';
      if (e instanceof HttpError && e.status === 401) {
        form = 'Incorrect email or password';
      } else if (e instanceof HttpError && e.status === 423) {
        form = 'This account is locked. Contact support.';
      } else if (isConnectivityError(e)) {
        form = 'Cannot reach the server. Check your connection.';
      }
      setErrors({ form });
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={[styles.flex, { backgroundColor: t.background }]}>
      <ScrollView
        testID={ids.screen}
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled">
        <Text accessibilityRole="header" style={[styles.title, { color: t.text }]}>
          ShopLite
        </Text>
        <Text style={[styles.subtitle, { color: t.muted }]}>Sign in to continue</Text>
        <TextField
          label="Email"
          testID={ids.email}
          errorTestID={ids.emailError}
          error={errors.email}
          value={email}
          onChangeText={setEmail}
          autoCapitalize="none"
          autoCorrect={false}
          keyboardType="email-address"
          returnKeyType="next"
        />
        <TextField
          label="Password"
          testID={ids.password}
          errorTestID={ids.passwordError}
          error={errors.password}
          value={password}
          onChangeText={setPassword}
          // A secure field makes iOS show a "Save Password?" popup over the app.
          secureTextEntry={!env.disableAutofill}
          textContentType={env.disableAutofill ? 'none' : 'password'}
          returnKeyType="go"
          onSubmitEditing={submit}
        />
        {errors.form ? (
          <View accessibilityRole="alert">
            <Text testID={ids.formError} style={[styles.formError, { color: t.danger }]}>
              {errors.form}
            </Text>
          </View>
        ) : null}
        <Button testID={ids.submit} title="Sign in" onPress={submit} loading={loading} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  content: { padding: 24, paddingTop: 64 },
  title: { fontSize: 32, fontWeight: '800' },
  subtitle: { fontSize: 16, marginBottom: 32, marginTop: 4 },
  formError: { marginBottom: 12, fontSize: 14 },
});
