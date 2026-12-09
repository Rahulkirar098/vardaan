import React, { useMemo, useState } from 'react';
import { Pressable, View } from 'react-native';
import { Check, ChevronDown } from 'lucide-react-native';
import { colors } from '../../../theme';
import { AppDivider } from '../AppDivider';
import { AppIcon } from '../AppIcon';
import { AppInput } from '../AppInput';
import { AppModal } from '../AppModal';
import { AppText } from '../AppText';
import { DEFAULT_COUNTRIES, styles } from './styles';
import type { AppPhoneCountry, AppPhoneInputProps } from './types';

export function AppPhoneInput({
  label,
  value,
  onChangeText,
  countryCode,
  defaultCountryCode = 'IN',
  onCountryChange,
  countries = DEFAULT_COUNTRIES,
  placeholder = 'Enter phone number',
  error,
  helperText,
  disabled = false,
  required = false,
  maxLength = 15,
  accessibilityLabel,
  containerStyle,
  testID,
}: AppPhoneInputProps) {
  const isCountryControlled = countryCode !== undefined;
  const [internalCountryCode, setInternalCountryCode] =
    useState(defaultCountryCode);
  const [isPickerOpen, setIsPickerOpen] = useState(false);

  const activeIso2 = isCountryControlled ? countryCode : internalCountryCode;
  const activeCountry = useMemo(
    () =>
      countries.find(c => c.iso2 === activeIso2) ??
      countries[0] ??
      DEFAULT_COUNTRIES[0],
    [activeIso2, countries],
  );

  const handleSelectCountry = (country: AppPhoneCountry) => {
    if (!isCountryControlled) {
      setInternalCountryCode(country.iso2);
    }
    onCountryChange?.(country);
    setIsPickerOpen(false);
  };

  const countryTrigger = (
    <View style={styles.countryTrigger}>
      <Pressable
        accessibilityLabel={`Country calling code ${activeCountry.name} ${activeCountry.callingCode}`}
        accessibilityRole="button"
        accessibilityState={{ disabled, expanded: isPickerOpen }}
        disabled={disabled}
        onPress={() => {
          if (!disabled) {
            setIsPickerOpen(true);
          }
        }}
        style={styles.countryTrigger}
        testID={testID ? `${testID}-country-trigger` : undefined}
      >
        <AppText
          variant="bodySmall"
          weight="semibold"
          color={disabled ? 'textDisabled' : 'textPrimary'}
        >
          {`${activeCountry.iso2} ${activeCountry.callingCode}`}
        </AppText>
        <AppIcon
          icon={ChevronDown}
          size="xs"
          color={disabled ? colors.textDisabled : colors.textSecondary}
        />
      </Pressable>
      <AppDivider
        orientation="vertical"
        spacing={0}
        style={styles.countryDivider}
      />
    </View>
  );

  return (
    <View style={containerStyle}>
      <AppInput
        label={label}
        value={value}
        onChangeText={onChangeText}
        type="phone"
        placeholder={placeholder}
        error={error}
        helperText={helperText}
        disabled={disabled}
        required={required}
        maxLength={maxLength}
        leftIcon={countryTrigger}
        accessibilityLabel={accessibilityLabel ?? label ?? 'Phone number'}
        testID={testID}
      />

      <AppModal
        visible={isPickerOpen}
        onClose={() => setIsPickerOpen(false)}
        title="Select Country Code"
        size="small"
        testID={testID ? `${testID}-country-modal` : undefined}
      >
        <View style={styles.countryList}>
          {countries.map((country, index) => {
            const isSelected = country.iso2 === activeCountry.iso2;
            const isLast = index === countries.length - 1;

            return (
              <React.Fragment key={country.iso2}>
                <Pressable
                  accessibilityLabel={`${country.name} ${country.callingCode}`}
                  accessibilityRole="button"
                  accessibilityState={{ selected: isSelected }}
                  onPress={() => handleSelectCountry(country)}
                  style={({ pressed }) => [
                    styles.countryRow,
                    isSelected ? styles.countryRowSelected : undefined,
                    pressed ? styles.countryRowPressed : undefined,
                  ]}
                  testID={
                    testID
                      ? `${testID}-country-option-${country.iso2}`
                      : undefined
                  }
                >
                  <View style={styles.countryInfo}>
                    <AppText
                      variant="bodySmall"
                      weight={isSelected ? 'semibold' : 'regular'}
                      color={isSelected ? 'primaryDark' : 'textPrimary'}
                    >
                      {country.name}
                    </AppText>
                  </View>

                  <View style={styles.countryMeta}>
                    <AppText
                      variant="bodySmall"
                      weight="semibold"
                      color={isSelected ? 'primaryDark' : 'textSecondary'}
                    >
                      {country.callingCode}
                    </AppText>
                    {isSelected ? (
                      <AppIcon icon={Check} size="sm" color={colors.primary} />
                    ) : null}
                  </View>
                </Pressable>
                {!isLast ? <AppDivider spacing={0} /> : null}
              </React.Fragment>
            );
          })}
        </View>
      </AppModal>
    </View>
  );
}

export type {
  AppPhoneCountry,
  AppPhoneInputProps,
  AppPhoneValue,
} from './types';
export default AppPhoneInput;
