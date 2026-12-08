import { Dimensions, PixelRatio, Platform } from 'react-native';

// Design reference dimensions (iPhone 8 Plus / 414x736 dp baseline)
const SCREEN_HEIGHT = 736;
const SCREEN_WIDTH = 414;

/**
 * Initial window dimensions captured at module load.
 * Not reactive to rotation or window resizing; use `useWindowDimensions()`
 * inside React components when live dimension updates are needed.
 */
const initialWindow = Dimensions.get('window');
export const width = initialWindow.width;
export const height = initialWindow.height;

/** Clamp a numeric value within inclusive `[min, max]` bounds. */
export const clamp = (value: number, min: number, max: number): number => {
  return Math.min(Math.max(value, min), max);
};

/** Scale a dimension linearly against the 414dp reference width (portrait-normalized). */
export const horizontalScale = (size = 1): number => {
  const { width: currentWidth, height: currentHeight } =
    Dimensions.get('window');
  const shortSide = Math.min(currentWidth, currentHeight);
  return PixelRatio.roundToNearestPixel((shortSide / SCREEN_WIDTH) * size);
};

/** Scale a dimension linearly against the 736dp reference height (portrait-normalized). */
export const verticalScale = (size = 1): number => {
  const { width: currentWidth, height: currentHeight } =
    Dimensions.get('window');
  const longSide = Math.max(currentWidth, currentHeight);
  return PixelRatio.roundToNearestPixel((longSide / SCREEN_HEIGHT) * size);
};

/** Default width-based proportional scale. */
export const scale = (size = 1): number => {
  return horizontalScale(size);
};

/**
 * Scale a dimension moderately between its base size and full proportional scale.
 * Lower `factor` values (e.g. 0.25-0.35) prevent excessive growth on tablets.
 */
export const moderateScale = (size: number, factor = 0.5): number => {
  const { width: currentWidth, height: currentHeight } =
    Dimensions.get('window');
  const shortSide = Math.min(currentWidth, currentHeight);
  const scaled = (shortSide / SCREEN_WIDTH) * size;
  return PixelRatio.roundToNearestPixel(size + (scaled - size) * factor);
};

export const platform = Platform.OS;

export default scale;
