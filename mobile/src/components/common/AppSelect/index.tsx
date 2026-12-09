import React from 'react';
import {
  ActivityIndicator,
  FlatList,
  Modal,
  Pressable,
  View,
} from 'react-native';
import { Check, ChevronDown, X } from 'lucide-react-native';
import { colors } from '../../../theme';
import { AppDivider } from '../AppDivider';
import { AppIcon } from '../AppIcon';
import { AppSearchInput } from '../AppSearchInput';
import { AppText } from '../AppText';
import { styles } from './styles';
import type { AppSelectOption, AppSelectProps } from './types';

const renderSeparator = () => <AppDivider />;

export function AppSelect({
  label,
  value,
  onChange,
  options,
  placeholder = 'Select an option',
  disabled = false,
  error,
  helperText,
  searchable = false,
  clearable = false,
  required = false,
  loading = false,
  emptyText = 'No options available',
  testID,
  style,
  accessibilityLabel,
  accessibilityHint,
  accessibilityState,
  ...accessibilityProps
}: AppSelectProps) {
  const [isOpen, setIsOpen] = React.useState(false);
  const [searchQuery, setSearchQuery] = React.useState('');

  const hasError = Boolean(error);
  const selectedOption = React.useMemo(
    () => options.find(option => option.value === value),
    [options, value],
  );

  const filteredOptions = React.useMemo(() => {
    const trimmed = searchQuery.trim().toLowerCase();
    if (!searchable || trimmed.length === 0) return options;
    return options.filter(option =>
      option.label.toLowerCase().includes(trimmed),
    );
  }, [options, searchQuery, searchable]);

  const openModal = () => {
    if (disabled) return;
    setSearchQuery('');
    setIsOpen(true);
  };

  const closeModal = () => {
    setIsOpen(false);
    setSearchQuery('');
  };

  const handleSelectOption = (option: AppSelectOption) => {
    if (option.disabled) return;
    onChange(option.value);
    closeModal();
  };

  const handleClear = () => {
    if (disabled) return;
    onChange(null);
  };

  const resolvedHint = accessibilityHint ?? (error || helperText);

  return (
    <View style={[styles.wrapper, style]}>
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

      <Pressable
        accessibilityRole="button"
        accessibilityLabel={accessibilityLabel ?? label ?? placeholder}
        accessibilityHint={resolvedHint}
        accessibilityState={{
          ...accessibilityState,
          disabled,
          expanded: isOpen,
        }}
        disabled={disabled}
        onPress={disabled ? undefined : openModal}
        testID={testID}
        style={({ pressed }) => [
          styles.trigger,
          hasError && styles.triggerError,
          disabled && styles.triggerDisabled,
          pressed && !disabled && styles.triggerPressed,
        ]}
        {...accessibilityProps}
      >
        <AppText
          variant="body"
          color={
            disabled
              ? 'textDisabled'
              : selectedOption
                ? 'textPrimary'
                : 'textDisabled'
          }
          numberOfLines={1}
          ellipsizeMode="tail"
          style={styles.triggerText}
        >
          {selectedOption ? selectedOption.label : placeholder}
        </AppText>

        <View style={styles.actions}>
          {clearable && selectedOption && !disabled ? (
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Clear selection"
              hitSlop={8}
              onPress={handleClear}
              style={styles.iconButton}
              testID={testID ? `${testID}-clear` : 'select-clear-button'}
            >
              <AppIcon icon={X} size="sm" color={colors.textSecondary} />
            </Pressable>
          ) : null}
          <AppIcon
            icon={ChevronDown}
            size="md"
            color={disabled ? colors.textDisabled : colors.textSecondary}
          />
        </View>
      </Pressable>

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

      <Modal
        visible={isOpen}
        transparent
        animationType="fade"
        onRequestClose={closeModal}
        testID={testID ? `${testID}-modal` : 'select-modal'}
      >
        <View style={styles.modalOverlay}>
          <Pressable
            accessibilityLabel="Close selection modal"
            onPress={closeModal}
            style={styles.modalBackdrop}
          />
          <View style={styles.modalCard}>
            <View style={styles.modalHeader}>
              <AppText
                variant="h3"
                weight="semibold"
                numberOfLines={1}
                ellipsizeMode="tail"
                style={styles.modalTitle}
              >
                {label ?? placeholder}
              </AppText>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Close options"
                hitSlop={8}
                onPress={closeModal}
                style={styles.iconButton}
                testID={testID ? `${testID}-close` : 'select-close-button'}
              >
                <AppIcon icon={X} size="md" color={colors.textPrimary} />
              </Pressable>
            </View>

            {searchable ? (
              <View style={styles.searchContainer}>
                <AppSearchInput
                  value={searchQuery}
                  onChangeText={setSearchQuery}
                  placeholder="Search options..."
                  testID={testID ? `${testID}-search` : 'select-search-input'}
                />
              </View>
            ) : null}

            {loading ? (
              <View style={styles.stateContainer}>
                <ActivityIndicator size="small" color={colors.primary} />
                <AppText variant="bodySmall" color="textSecondary">
                  Loading options...
                </AppText>
              </View>
            ) : (
              <FlatList
                data={filteredOptions}
                keyExtractor={item => item.value}
                keyboardShouldPersistTaps="handled"
                ItemSeparatorComponent={renderSeparator}
                ListEmptyComponent={
                  <View style={styles.stateContainer}>
                    <AppText variant="bodySmall" color="textSecondary">
                      {searchQuery.trim().length > 0
                        ? 'No matching options'
                        : emptyText}
                    </AppText>
                  </View>
                }
                renderItem={({ item }) => {
                  const isSelected = item.value === value;
                  const isOptionDisabled = Boolean(item.disabled);

                  return (
                    <Pressable
                      accessibilityRole="button"
                      accessibilityState={{
                        selected: isSelected,
                        disabled: isOptionDisabled,
                      }}
                      disabled={isOptionDisabled}
                      onPress={
                        isOptionDisabled
                          ? undefined
                          : () => handleSelectOption(item)
                      }
                      testID={
                        testID
                          ? `${testID}-option-${item.value}`
                          : `select-option-${item.value}`
                      }
                      style={({ pressed }) => [
                        styles.optionRow,
                        isSelected && styles.optionRowSelected,
                        pressed && !isOptionDisabled && styles.optionRowPressed,
                      ]}
                    >
                      <AppText
                        variant="bodySmall"
                        weight={isSelected ? 'semibold' : 'regular'}
                        color={
                          isOptionDisabled
                            ? 'textDisabled'
                            : isSelected
                              ? 'primaryDark'
                              : 'textPrimary'
                        }
                        numberOfLines={2}
                        style={styles.optionLabel}
                      >
                        {item.label}
                      </AppText>
                      {isSelected ? (
                        <AppIcon
                          icon={Check}
                          size="sm"
                          color={colors.primary}
                        />
                      ) : null}
                    </Pressable>
                  );
                }}
              />
            )}
          </View>
        </View>
      </Modal>
    </View>
  );
}

export type { AppSelectOption, AppSelectProps } from './types';
export default AppSelect;
