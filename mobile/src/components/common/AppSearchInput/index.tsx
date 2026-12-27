import React from 'react';
import { ActivityIndicator, Pressable } from 'react-native';
import { Search, X } from 'lucide-react-native';
import { colors } from '../../../theme';
import { AppIcon } from '../AppIcon';
import { AppInput, type AppInputRef } from '../AppInput';
import { styles } from './styles';
import type { AppSearchInputProps } from './types';

export const AppSearchInput = React.forwardRef<AppInputRef, AppSearchInputProps>(
  function AppSearchInputComponent(
    {
      value,
      onChangeText,
      placeholder = 'Search...',
      loading = false,
      disabled = false,
      onClear,
      debounceMs,
      testID,
      style,
      returnKeyType = 'search',
      autoCapitalize = 'none',
      autoCorrect = false,
      accessibilityLabel = 'Search',
      ...inputProps
    },
    ref,
  ) {
    const isDebounced = debounceMs !== undefined && debounceMs > 0;
    const [localValue, setLocalValue] = React.useState(value);
    const debounceTimerRef = React.useRef<ReturnType<typeof setTimeout> | null>(
      null,
    );

    React.useEffect(() => {
      setLocalValue(value);
    }, [value]);

    React.useEffect(() => {
      return () => {
        if (debounceTimerRef.current) {
          clearTimeout(debounceTimerRef.current);
          debounceTimerRef.current = null;
        }
      };
    }, []);

    const clearPendingDebounce = () => {
      if (debounceTimerRef.current) {
        clearTimeout(debounceTimerRef.current);
        debounceTimerRef.current = null;
      }
    };

    const handleChangeText = (nextText: string) => {
      if (disabled) return;
      setLocalValue(nextText);

      if (!isDebounced) {
        onChangeText(nextText);
        return;
      }

      clearPendingDebounce();
      debounceTimerRef.current = setTimeout(() => {
        debounceTimerRef.current = null;
        onChangeText(nextText);
      }, debounceMs);
    };

    const handleClear = () => {
      if (disabled) return;
      clearPendingDebounce();
      setLocalValue('');
      onChangeText('');
      onClear?.();
    };

    const displayValue = isDebounced ? localValue : value;

    const renderRightAccessory = () => {
      if (loading) {
        return (
          <ActivityIndicator
            size="small"
            color={colors.primary}
            testID={testID ? `${testID}-loading` : 'search-input-loading'}
          />
        );
      }

      if (displayValue.length > 0 && !disabled) {
        return (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Clear search"
            hitSlop={8}
            onPress={handleClear}
            style={styles.clearButton}
            testID={testID ? `${testID}-clear` : 'search-input-clear'}
          >
            <AppIcon icon={X} size="md" color={colors.textSecondary} />
          </Pressable>
        );
      }

      return undefined;
    };

    return (
      <AppInput
        ref={ref}
        type="text"
        value={displayValue}
        onChangeText={handleChangeText}
        placeholder={placeholder}
        disabled={disabled}
        returnKeyType={returnKeyType}
        autoCapitalize={autoCapitalize}
        autoCorrect={autoCorrect}
        accessibilityLabel={accessibilityLabel}
        containerStyle={style}
        inputContainerStyle={styles.inputContainer}
        testID={testID}
        leftIcon={
          <AppIcon
            icon={Search}
            size="md"
            color={disabled ? colors.textDisabled : colors.textSecondary}
          />
        }
        rightIcon={renderRightAccessory()}
        {...inputProps}
      />
    );
  },
);

AppSearchInput.displayName = 'AppSearchInput';

export type { AppSearchInputProps } from './types';
export default AppSearchInput;
