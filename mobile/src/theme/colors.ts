export const colors = {
  primary: '#15803D',
  primaryLight: '#DCFCE7',
  primaryBright: '#22C55E',
  primaryDark: '#166534',
  gradientTop: '#86EFAC',
  gradientBottom: '#064E3B',

  background: '#F8FAFC',
  surface: '#FFFFFF',
  surfaceGreen: '#F0FDF4',

  textPrimary: '#111827',
  textSecondary: '#6B7280',
  textDisabled: '#9CA3AF',

  border: '#E5E7EB',

  success: '#16A34A',
  warning: '#D97706',
  error: '#DC2626',
  info: '#2563EB',

  white: '#FFFFFF',
  black: '#000000',
} as const;

export type ColorToken = keyof typeof colors;
