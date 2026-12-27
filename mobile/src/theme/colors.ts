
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

/**
 * Frosted Glass Tokens (shared palette harmony with frontend/src/theme/colors.js)
 * Exported separately so ColorToken remains a strict flat ColorValue key union.
 */
export const glassColors = {
  canvas: '#F5F2F9',
  canvasPink: '#FAD3E8',
  canvasMint: '#C8F7DC',
  canvasSky: '#EDF3FF',
  canvasGlowPrimary: 'rgba(244, 114, 182, 0.22)',
  canvasGlowSecondary: 'rgba(52, 211, 153, 0.20)',
  canvasGlowAccent: 'rgba(96, 165, 250, 0.14)',
  pinkGlow: 'rgba(244, 114, 182, 0.24)',
  greenGlow: 'rgba(52, 211, 153, 0.22)',
  pinkTint: 'rgba(255, 238, 247, 0.72)',
  greenTint: 'rgba(232, 253, 242, 0.72)',
  surface: 'rgba(255, 255, 255, 0.68)',
  surfaceStrong: 'rgba(255, 255, 255, 0.84)',
  surfaceSubtle: 'rgba(255, 255, 255, 0.50)',
  surfaceTinted: 'rgba(118, 118, 128, 0.12)',
  iosFill: 'rgba(255, 255, 255, 0.58)',
  iosTrackOff: 'rgba(120, 120, 128, 0.24)',
  iosGreen: '#34C759',
  iosPink: '#F472B6',
  iosBlue: '#007AFF',
  border: 'rgba(205, 213, 230, 0.65)',
  borderLight: 'rgba(255, 255, 255, 0.88)',
  highlight: 'rgba(255, 255, 255, 0.96)',
  backdrop: 'rgba(15, 23, 42, 0.36)',
} as const;

export type ColorToken = keyof typeof colors;
