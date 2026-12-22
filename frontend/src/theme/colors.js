/**
 * Unified Brand Color Tokens (aligned with mobile/src/theme/colors.ts)
 * Primary — Navy (#20263D)
 */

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
  surfaceGreen: '#F8F9FC',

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
  errorDark: '#B83636',
  errorLight: '#FFEBEE',
  info: '#426B9B',
  infoLight: '#E3F2FD',

  white: '#FFFFFF',
  black: '#000000',

  // Web theme semantic aliases mapped directly to mobile tokens
  primaryHover: '#343B56',
  primaryForeground: '#FFFFFF',
  card: '#FFFFFF',
  secondary: '#F8F9FC',
  lightGrayBg: '#E8EAF0',
  borderSoft: '#E8EAF0',
  input: '#C7CCDA',
  ring: '#20263D',
  foreground: '#151925',
  secondaryText: '#555D70',
  mutedForeground: '#A0A5B2',
  lightBlueBg: '#E8EAF0',
  lightBlueAccent: '#426B9B',
  strongBlue: '#20263D',
  sidebar: '#FFFFFF',
  sidebarActiveBg: '#E8EAF0',
  sidebarActiveText: '#151925',
  destructive: '#D64545',
  destructiveForeground: '#FFFFFF',

  status: {
    success: {
      main: '#16845B',
      light: '#E8F5E9',
      border: '#B7E1D1',
      text: '#16845B',
    },
    warning: {
      main: '#D99027',
      light: '#FFF3E0',
      border: '#F5D29E',
      text: '#D99027',
    },
    danger: {
      main: '#D64545',
      light: '#FFEBEE',
      border: '#F3BABA',
      text: '#D64545',
    },
    info: {
      main: '#426B9B',
      light: '#E3F2FD',
      border: '#B6D3EE',
      text: '#426B9B',
    },
    neutral: {
      main: '#555D70',
      light: '#F4F5F9',
      border: '#C7CCDA',
      text: '#555D70',
    },
  },

  charts: [
    '#20263D',
    '#16845B',
    '#426B9B',
    '#D99027',
    '#D64545',
  ],

  overlay: 'rgba(21, 25, 37, 0.45)',
};

export default colors;
