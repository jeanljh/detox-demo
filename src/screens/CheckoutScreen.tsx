import React, { useState } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, Text, View } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { Address, PaymentDetails } from '../../shared/apiTypes';
import { TestIDs } from '../../shared/testIDs';
import { api } from '../api/endpoints';
import { HttpError, isConnectivityError } from '../api/errors';
import { Button } from '../components/Button';
import { TextField } from '../components/TextField';
import type { RootStackParamList } from '../navigation/types';
import { selectSubtotalCents, useCartStore } from '../store/cartStore';
import { useTheme } from '../theme/theme';
import { formatPrice } from '../utils/format';
import { digitsOnly, FieldErrors, validateAddress, validatePayment } from '../utils/validation';

const ids = TestIDs.checkout;
type Props = NativeStackScreenProps<RootStackParamList, 'Checkout'>;
type Step = 'address' | 'payment' | 'review';
const STEPS: Step[] = ['address', 'payment', 'review'];
const STEP_TITLES: Record<Step, string> = { address: 'Address', payment: 'Payment', review: 'Review' };

const formatCard = (v: string) =>
  digitsOnly(v)
    .slice(0, 19)
    .replace(/(\d{4})(?=\d)/g, '$1 ');

const formatExpiry = (v: string) => {
  const d = digitsOnly(v).slice(0, 4);
  return d.length > 2 ? `${d.slice(0, 2)}/${d.slice(2)}` : d;
};

export function CheckoutScreen({ navigation }: Props) {
  const t = useTheme();
  const lines = useCartStore(s => s.lines);
  const clearCart = useCartStore(s => s.clear);
  const total = useCartStore(selectSubtotalCents);

  const [step, setStep] = useState<Step>('address');
  const [address, setAddress] = useState<Address>({ fullName: '', street: '', city: '', postcode: '' });
  const [payment, setPayment] = useState<PaymentDetails>({ cardNumber: '', expiry: '', cvc: '' });
  const [errors, setErrors] = useState<FieldErrors<string>>({});
  const [submitError, setSubmitError] = useState<string>();
  const [submitting, setSubmitting] = useState(false);

  const err = (field: string) => ({ error: errors[field], errorTestID: ids.fieldError(field) });

  const next = () => {
    const found = step === 'address' ? validateAddress(address) : validatePayment(payment);
    setErrors(found);
    if (Object.keys(found).length === 0) {
      setStep(step === 'address' ? 'payment' : 'review');
    }
  };

  const back = () => {
    setErrors({});
    if (step === 'address') {
      navigation.goBack();
    } else {
      setStep(step === 'review' ? 'payment' : 'address');
    }
  };

  const placeOrder = async () => {
    setSubmitting(true);
    setSubmitError(undefined);
    try {
      const order = await api.createOrder({
        lines: lines.map(l => ({ productId: l.productId, quantity: l.quantity })),
        address,
        payment: { ...payment, cardNumber: digitsOnly(payment.cardNumber) },
      });
      clearCart();
      navigation.replace('Confirmation', { orderId: order.id });
    } catch (e) {
      if (e instanceof HttpError && e.code === 'CARD_DECLINED') {
        setSubmitError('Your card was declined. Use a different card.');
      } else if (e instanceof HttpError && e.code === 'OUT_OF_STOCK') {
        setSubmitError('Some items are no longer in stock.');
      } else if (isConnectivityError(e)) {
        setSubmitError('Connection lost. Check your orders before trying again.');
      } else {
        setSubmitError('Could not place your order. Try again.');
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <KeyboardAvoidingView
      style={[styles.flex, { backgroundColor: t.background }]}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView
        testID={ids.screen}
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled">
        <Text testID={ids.stepIndicator} style={[styles.step, { color: t.muted }]}>
          Step {STEPS.indexOf(step) + 1} of 3 · {STEP_TITLES[step]}
        </Text>

        {step === 'address' && (
          <View>
            <TextField
              label="Full name"
              testID={ids.fullName}
              value={address.fullName}
              onChangeText={fullName => setAddress({ ...address, fullName })}
              {...err('fullName')}
            />
            <TextField
              label="Street"
              testID={ids.street}
              value={address.street}
              onChangeText={street => setAddress({ ...address, street })}
              {...err('street')}
            />
            <TextField
              label="City"
              testID={ids.city}
              value={address.city}
              onChangeText={city => setAddress({ ...address, city })}
              {...err('city')}
            />
            <TextField
              label="Postcode"
              testID={ids.postcode}
              value={address.postcode}
              autoCapitalize="characters"
              onChangeText={postcode => setAddress({ ...address, postcode })}
              {...err('postcode')}
            />
            <Button testID={ids.toPayment} title="Continue to payment" onPress={next} />
          </View>
        )}

        {step === 'payment' && (
          <View>
            <TextField
              label="Card number"
              testID={ids.cardNumber}
              keyboardType="number-pad"
              value={payment.cardNumber}
              onChangeText={v => setPayment({ ...payment, cardNumber: formatCard(v) })}
              {...err('cardNumber')}
            />
            <TextField
              label="Expiry (MM/YY)"
              testID={ids.expiry}
              keyboardType="number-pad"
              value={payment.expiry}
              onChangeText={v => setPayment({ ...payment, expiry: formatExpiry(v) })}
              {...err('expiry')}
            />
            <TextField
              label="CVC"
              testID={ids.cvc}
              keyboardType="number-pad"
              secureTextEntry
              maxLength={4}
              value={payment.cvc}
              onChangeText={cvc => setPayment({ ...payment, cvc })}
              {...err('cvc')}
            />
            <Button testID={ids.toReview} title="Review order" onPress={next} />
          </View>
        )}

        {step === 'review' && (
          <View style={styles.review}>
            {lines.map(l => (
              <Text key={l.productId} style={{ color: t.text }}>
                {l.quantity} × {l.name} — {formatPrice(l.quantity * l.priceCents)}
              </Text>
            ))}
            <Text style={{ color: t.muted }}>
              Ship to {address.fullName}, {address.city}
            </Text>
            <Text style={{ color: t.muted }}>Card ending {digitsOnly(payment.cardNumber).slice(-4)}</Text>
            <Text testID={ids.reviewTotal} style={[styles.total, { color: t.text }]}>
              Total: {formatPrice(total)}
            </Text>
            {submitError ? (
              <Text testID={ids.submitError} accessibilityRole="alert" style={{ color: t.danger }}>
                {submitError}
              </Text>
            ) : null}
            <Button testID={ids.placeOrder} title="Place order" onPress={placeOrder} loading={submitting} />
          </View>
        )}

        <View style={styles.backRow}>
          <Button testID={ids.back} title="Back" variant="secondary" onPress={back} disabled={submitting} />
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  content: { padding: 20 },
  step: { marginBottom: 16, fontSize: 14 },
  review: { gap: 10 },
  total: { fontSize: 20, fontWeight: '800', marginVertical: 8 },
  backRow: { marginTop: 12 },
});
