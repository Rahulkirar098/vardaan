import type { StyleProp, ViewStyle } from 'react-native';

export interface AppPhoneCountry {
  iso2: string;
  name: string;
  callingCode: string;
}

export interface AppPhoneValue {
  countryCode: string;
  callingCode: string;
  number: string;
}

export interface AppPhoneInputProps {
  label?: string;
  value: string;
  onChangeText: (phoneNumber: string) => void;
  countryCode?: string;
  defaultCountryCode?: string;
  onCountryChange?: (country: AppPhoneCountry) => void;
  countries?: AppPhoneCountry[];
  placeholder?: string;
  error?: string;
  helperText?: string;
  disabled?: boolean;
  required?: boolean;
  maxLength?: number;
  accessibilityLabel?: string;
  containerStyle?: StyleProp<ViewStyle>;
  testID?: string;
}
