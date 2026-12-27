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

  // Frosted Glass Tokens (Apple iOS Liquid Glass w/ subtle pink & green aurora)
  glass: {
    canvas: 'linear-gradient(145deg, #F6F3F8 0%, #F1F5FA 48%, #F2F7F4 100%)',
    canvasGlowPrimary: 'rgba(255, 92, 168, 0.13)',
    canvasGlowSecondary: 'rgba(52, 199, 89, 0.12)',
    canvasGlowAccent: 'rgba(0, 122, 255, 0.08)',
    pinkGlow: 'rgba(255, 92, 168, 0.16)',
    greenGlow: 'rgba(52, 199, 89, 0.15)',
    pinkTint: 'rgba(255, 240, 248, 0.72)',
    greenTint: 'rgba(237, 252, 243, 0.72)',
    surface: 'rgba(255, 255, 255, 0.72)',
    surfaceStrong: 'rgba(255, 255, 255, 0.85)',
    surfaceSubtle: 'rgba(248, 246, 251, 0.66)',
    surfaceHover: 'rgba(255, 255, 255, 0.92)',
    surfaceTinted: 'rgba(118, 118, 128, 0.10)',
    iosFill: 'rgba(118, 118, 128, 0.09)',
    iosFillActive: 'rgba(255, 255, 255, 0.96)',
    iosGreen: '#34C759',
    iosPink: '#FF5CA8',
    iosBlue: '#007AFF',
    surfaceGradient:
      'linear-gradient(140deg, rgba(255, 255, 255, 0.88) 0%, rgba(255, 244, 250, 0.68) 48%, rgba(242, 253, 247, 0.68) 100%)',
    elevatedGradient:
      'linear-gradient(145deg, rgba(255, 255, 255, 0.94) 0%, rgba(255, 247, 252, 0.84) 52%, rgba(245, 254, 249, 0.84) 100%)',
    pillGradient:
      'linear-gradient(135deg, rgba(255, 236, 246, 0.85) 0%, rgba(235, 251, 242, 0.85) 100%)',
    border: 'rgba(255, 255, 255, 0.90)',
    borderOuter: 'rgba(60, 60, 67, 0.11)',
    hairline: 'rgba(60, 60, 67, 0.10)',
    highlight: 'rgba(255, 255, 255, 0.96)',
    navyPanel: 'linear-gradient(155deg, rgba(30, 32, 54, 0.96) 0%, rgba(24, 27, 46, 0.95) 55%, rgba(28, 48, 56, 0.93) 100%)',
    navyGlass: 'rgba(255, 255, 255, 0.12)',
    navyBorder: 'rgba(255, 255, 255, 0.18)',
    backdrop: 'rgba(15, 23, 42, 0.28)',
  },
};

export default colors;
