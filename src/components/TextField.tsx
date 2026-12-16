import React from 'react';
import { StyleSheet, Text, TextInput, TextInputProps, View } from 'react-native';
import { useTheme } from '../theme/theme';

interface Props extends Omit<TextInputProps, 'testID'> {
  label: string;
  testID: string;
  error?: string;
  errorTestID?: string;
}

export function TextField({ label, testID, error, errorTestID, style, ...rest }: Props) {
  const t = useTheme();
  return (
    <View style={styles.container}>
      <Text style={[styles.label, { color: t.muted }]}>{label}</Text>
      <TextInput
        testID={testID}
        accessibilityLabel={label}
        placeholderTextColor={t.muted}
        style={[
          styles.input,
          { color: t.text, backgroundColor: t.surface, borderColor: error ? t.danger : t.border },
          style,
        ]}
        {...rest}
      />
      {error ? (
        <Text testID={errorTestID} style={[styles.error, { color: t.danger }]}>
          {error}
        </Text>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { marginBottom: 12 },
  label: { fontSize: 13, marginBottom: 4 },
  input: { borderWidth: 1, borderRadius: 8, paddingHorizontal: 12, minHeight: 44, fontSize: 16 },
  error: { fontSize: 13, marginTop: 4 },
});
