import React from 'react';
import {
  Pressable,
  TextInput,
  View,
  type TextInputProps,
} from 'react-native';
import { Eye, EyeOff } from 'lucide-react-native';
import { colors } from '../../../theme';
import { AppIcon } from '../AppIcon';
import { AppText } from '../AppText';
import { styles } from './styles';
import type { AppInputProps, AppInputRef, AppInputType } from './types';

const INPUT_TYPE_DEFAULTS: Record<AppInputType, Partial<TextInputProps>> = {
  text: {
    keyboardType: 'default',
    autoCapitalize: 'sentences',
    autoCorrect: true,
  },
  email: {
    keyboardType: 'email-address',
    autoCapitalize: 'none',
    autoCorrect: false,
    textContentType: 'emailAddress',
    autoComplete: 'email',
  },
  password: {
    keyboardType: 'default',
    autoCapitalize: 'none',
    autoCorrect: false,
    textContentType: 'password',
    autoComplete: 'password',
  },
  number: {
    keyboardType: 'numeric',
    autoCapitalize: 'none',
    autoCorrect: false,
  },
  phone: {
    keyboardType: 'phone-pad',
    autoCapitalize: 'none',
    autoCorrect: false,
    textContentType: 'telephoneNumber',
    autoComplete: 'tel',
  },
};

export const AppInput = React.forwardRef<AppInputRef, AppInputProps>(
  function AppInputComponent(
    {
      label,
      value,
      onChangeText,
      placeholder,
      type = 'text',
      error,
      helperText,
      disabled = false,
      required = false,
      showPasswordToggle = true,
      leftIcon,
      rightIcon,
      maxLength,
      containerStyle,
      inputContainerStyle,
      inputStyle,
      placeholderTextColor,
      accessibilityLabel,
      accessibilityHint,
      accessibilityState,
      secureTextEntry,
      onFocus,
      onBlur,
      testID,
      ...textInputProps
    },
    ref,
  ) {
    const [isFocused, setIsFocused] = React.useState(false);
    const [isPasswordVisible, setIsPasswordVisible] = React.useState(false);

    const isPassword = type === 'password';
    const hasError = Boolean(error);
    const typeDefaults = INPUT_TYPE_DEFAULTS[type];

    const handleFocus: NonNullable<TextInputProps['onFocus']> = event => {
      setIsFocused(true);
      onFocus?.(event);
    };

    const handleBlur: NonNullable<TextInputProps['onBlur']> = event => {
      setIsFocused(false);
      onBlur?.(event);
    };

    const resolvedHint = accessibilityHint ?? (error || helperText);

    return (
      <View style={[styles.wrapper, containerStyle]}>
        {label ? (
          <AppText
            variant="label"
            color={hasError ? 'error' : disabled ? 'textDisabled' : 'textPrimary'}
            style={styles.label}
          >
            {label}
            {required ? (
              <AppText variant="label" color="error">
                {' *'}
              </AppText>
            ) : null}
          </AppText>
        ) : null}

        <View
          style={[
            styles.inputContainer,
            inputContainerStyle,
            isFocused && !disabled && !hasError && styles.inputContainerFocused,
            hasError && styles.inputContainerError,
            disabled && styles.inputContainerDisabled,
          ]}
        >
          {leftIcon ? <View style={styles.iconSlot}>{leftIcon}</View> : null}

          <TextInput
            ref={ref}
            {...typeDefaults}
            {...textInputProps}
            value={value}
            onChangeText={onChangeText}
            placeholder={placeholder}
            placeholderTextColor={placeholderTextColor ?? colors.textDisabled}
            editable={!disabled}
            maxLength={maxLength}
            secureTextEntry={
              isPassword
                ? showPasswordToggle
                  ? !isPasswordVisible
                  : true
                : secureTextEntry
            }
            onFocus={handleFocus}
            onBlur={handleBlur}
            accessibilityLabel={accessibilityLabel ?? label}
            accessibilityHint={resolvedHint}
            accessibilityState={{
              ...accessibilityState,
              disabled,
            }}
            testID={testID}
            style={[
              styles.input,
              disabled && styles.inputDisabled,
              inputStyle,
            ]}
          />

          {rightIcon ? <View style={styles.iconSlot}>{rightIcon}</View> : null}

          {isPassword && showPasswordToggle ? (
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={
                isPasswordVisible ? 'Hide password' : 'Show password'
              }
              accessibilityHint="Toggles password visibility"
              accessibilityState={{ disabled }}
              disabled={disabled}
              hitSlop={8}
              onPress={() => setIsPasswordVisible(prev => !prev)}
              style={styles.toggleButton}
              testID={
                testID ? `${testID}-password-toggle` : 'password-visibility-toggle'
              }
            >
              <AppIcon
                icon={isPasswordVisible ? EyeOff : Eye}
                size="md"
                color={disabled ? colors.textDisabled : colors.textSecondary}
              />
            </Pressable>
          ) : null}
        </View>

        {error ? (
          <AppText
            variant="caption"
            color="error"
            accessibilityRole="alert"
            style={styles.feedbackText}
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
  },
);

AppInput.displayName = 'AppInput';

export type { AppInputProps, AppInputRef, AppInputType } from './types';
export default AppInput;
