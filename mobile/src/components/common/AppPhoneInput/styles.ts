import { StyleSheet } from 'react-native';
import { colors, radius, spacing } from '../../../theme';
import type { AppPhoneCountry } from './types';

export const DEFAULT_COUNTRIES: AppPhoneCountry[] = [
  { iso2: 'IN', name: 'India', callingCode: '+91' },
  { iso2: 'US', name: 'United States', callingCode: '+1' },
  { iso2: 'GB', name: 'United Kingdom', callingCode: '+44' },
  { iso2: 'AE', name: 'United Arab Emirates', callingCode: '+971' },
  { iso2: 'SG', name: 'Singapore', callingCode: '+65' },
  { iso2: 'AU', name: 'Australia', callingCode: '+61' },
  { iso2: 'CA', name: 'Canada', callingCode: '+1' },
  { iso2: 'DE', name: 'Germany', callingCode: '+49' },
];

export const styles = StyleSheet.create({
  countryTrigger: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    paddingVertical: spacing.xs,
    paddingRight: spacing.xs,
  },
  countryDivider: {
    height: spacing.lg,
    marginLeft: spacing.xs,
  },
  countryList: {
    width: '100%',
  },
  countryRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.sm,
    borderRadius: radius.sm,
  },
  countryRowSelected: {
    backgroundColor: colors.surfaceGreen,
  },
  countryRowPressed: {
    backgroundColor: colors.background,
  },
  countryInfo: {
    flex: 1,
    minWidth: 0,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  countryMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
});

export default styles;
