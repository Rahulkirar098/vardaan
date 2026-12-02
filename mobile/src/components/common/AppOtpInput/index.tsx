import React, { useMemo, useRef, useState } from 'react';
import {
  TextInput,
  View,
  type TextInputProps,
} from 'react-native';
import { colors } from '../../../theme';
import { AppText } from '../AppText';
import { styles } from './styles';
import type { AppOtpInputProps } from './types';

function sanitizeDigits(raw: string): string {
  return raw.replace(/\D/g, '');
}

export function AppOtpInput({
  length = 6,
  value,
  defaultValue = '',
  onChange,
  onComplete,
  label,
  error,
  helperText,
  disabled = false,
  secureTextEntry = false,
  autoFocus = false,
  required = false,
  accessibilityLabel = 'Verification code',
  style,
  testID,
}: AppOtpInputProps) {
  const safeLength = Math.max(1, length);
  const isControlled = value !== undefined;
  const [internalValue, setInternalValue] = useState(() =>
    sanitizeDigits(defaultValue).slice(0, safeLength),
  );
  const [focusedIndex, setFocusedIndex] = useState<number | null>(null);
  const inputRefs = useRef<Array<React.ComponentRef<typeof TextInput> | null>>(
    [],
  );

  const currentValue = sanitizeDigits(isControlled ? value : internalValue).slice(
    0,
    safeLength,
  );
  const hasError = Boolean(error);

  const digits = useMemo(
    () =>
      Array.from({ length: safeLength }, (_, index) => currentValue[index] ?? ''),
    [currentValue, safeLength],
  );

  const commitValue = (nextDigits: string[]) => {
    const joined = nextDigits.join('').slice(0, safeLength);
    if (!isControlled) {
      setInternalValue(joined);
    }
    onChange?.(joined);
    if (joined.length === safeLength) {
      onComplete?.(joined);
    }
  };

  const handleChangeCell = (text: string, index: number) => {
    if (disabled) {
      return;
    }

    const cleaned = sanitizeDigits(text);
    const nextDigits = [...digits];

    if (cleaned.length === 0) {
      nextDigits[index] = '';
      commitValue(nextDigits);
      return;
    }

    if (cleaned.length > 1) {
      // Handle paste of multi-digit code across fields
      let cursor = index;
      for (const char of cleaned) {
        if (cursor >= safeLength) break;
        nextDigits[cursor] = char;
        cursor += 1;
      }
      commitValue(nextDigits);

      const nextFocusIndex = Math.min(safeLength - 1, cursor);
      if (cursor >= safeLength) {
        inputRefs.current[safeLength - 1]?.blur();
      } else {
        inputRefs.current[nextFocusIndex]?.focus();
      }
      return;
    }

    nextDigits[index] = cleaned;
    commitValue(nextDigits);

    if (index < safeLength - 1) {
      inputRefs.current[index + 1]?.focus();
    } else {
      inputRefs.current[index]?.blur();
    }
  };

  const handleKeyPress = (
    event: Parameters<NonNullable<TextInputProps['onKeyPress']>>[0],
    index: number,
  ) => {
    if (disabled) {
      return;
    }

    if (event.nativeEvent.key === 'Backspace') {
      if (digits[index]) {
        const nextDigits = [...digits];
        nextDigits[index] = '';
        commitValue(nextDigits);
        return;
      }

      if (index > 0) {
        const nextDigits = [...digits];
        nextDigits[index - 1] = '';
        commitValue(nextDigits);
        inputRefs.current[index - 1]?.focus();
      }
    }
  };

  return (
    <View style={[styles.wrapper, style]} testID={testID}>
      {label ? (
        <AppText
          variant="label"
          color={hasError ? 'error' : disabled ? 'textDisabled' : 'textPrimary'}
        >
          {label}
          {required ? (
            <AppText variant="label" color="error">
              {' *'}
            </AppText>
          ) : null}
        </AppText>
      ) : null}

      <View style={styles.cellsRow}>
        {digits.map((digit, index) => {
          const isFocused = focusedIndex === index;
          const isFilled = digit.length > 0;

          return (
            <TextInput
              key={index}
              ref={node => {
                inputRefs.current[index] = node;
              }}
              value={digit}
              onChangeText={text => handleChangeCell(text, index)}
              onKeyPress={event => handleKeyPress(event, index)}
              onFocus={() => setFocusedIndex(index)}
              onBlur={() =>
                setFocusedIndex(prev => (prev === index ? null : prev))
              }
              editable={!disabled}
              keyboardType="number-pad"
              textContentType="oneTimeCode"
              autoComplete="sms-otp"
              autoFocus={autoFocus && index === 0}
              secureTextEntry={secureTextEntry}
              maxLength={safeLength}
              selectTextOnFocus
              placeholder="•"
              placeholderTextColor={colors.textDisabled}
              accessibilityLabel={`${accessibilityLabel} digit ${index + 1} of ${safeLength}`}
              accessibilityState={{ disabled }}
              style={[
                styles.cell,
                isFocused && !disabled && !hasError
                  ? styles.cellFocused
                  : undefined,
                isFilled && !isFocused && !disabled && !hasError
                  ? styles.cellFilled
                  : undefined,
                hasError ? styles.cellError : undefined,
                disabled ? styles.cellDisabled : undefined,
              ]}
              testID={testID ? `${testID}-cell-${index}` : undefined}
            />
          );
        })}
      </View>

      {error ? (
        <AppText
          accessibilityRole="alert"
          variant="caption"
          color="error"
          style={styles.feedbackText}
          testID={testID ? `${testID}-error` : undefined}
        >
          {error}
        </AppText>
      ) : helperText ? (
        <AppText
          variant="caption"
          color="textSecondary"
          style={styles.feedbackText}
        >
          {helperText}
        </AppText>
      ) : null}
    </View>
  );
}

export type { AppOtpInputProps } from './types';
export default AppOtpInput;
