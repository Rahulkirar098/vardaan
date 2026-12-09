
export const colors = {
  // Primary — Navy
  primary: '#20263D',
  primaryLight: '#E8EAF0',
  primaryBright: '#343B56',
  primaryDark: '#171C30',

  // Backgrounds
  gradientTop: '#F8F9FC',
  gradientBottom: '#E9EBF2',

  background: '#F4F5F9',
  surface: '#FFFFFF',
  surfaceGreen: '#F8F9FC', // Retained key to avoid breaking existing references

  // Text
  textPrimary: '#151925',
  textSecondary: '#555D70',
  textDisabled: '#A0A5B2',

  // Borders
  border: '#C7CCDA',

  // Status colors — independent of brand
  success: '#16845B',
  successLight: '#E8F5E9',
  warning: '#D99027',
  warningLight: '#FFF3E0',
  error: '#D64545',
  errorLight: '#FFEBEE',
  info: '#426B9B',
  infoLight: '#E3F2FD',

  white: '#FFFFFF',
  black: '#000000',
} as const;

export type ColorToken = keyof typeof colors;
