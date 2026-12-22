/**
 * Web-compatible Scale Helpers (mirrors mobile/src/utils/scale.ts API)
 */

export const width = typeof window !== 'undefined' ? window.innerWidth : 1280;
export const height = typeof window !== 'undefined' ? window.innerHeight : 720;

export const clamp = (value, min, max) => Math.min(Math.max(value, min), max);

export const horizontalScale = (size = 1) => size;
export const verticalScale = (size = 1) => size;
export const scale = (size = 1) => size;
export const moderateScale = (size) => size;

export const platform = 'web';

export default scale;
