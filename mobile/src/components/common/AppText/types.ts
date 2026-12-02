import type { StyleProp, TextProps, TextStyle } from 'react-native';
import type { ColorToken } from '../../../theme';

export type AppTextVariant =
  | 'h1'
  | 'h2'
  | 'h3'
  | 'body'
  | 'bodySmall'
  | 'caption'
  | 'label';

export type AppTextWeight = 'regular' | 'medium' | 'semibold' | 'bold';

export type AppTextAlign = NonNullable<TextStyle['textAlign']>;

export type AppTextProps = Omit<TextProps, 'style'> & {
  variant?: AppTextVariant;
  color?: ColorToken;
  weight?: AppTextWeight;
  align?: AppTextAlign;
  style?: StyleProp<TextStyle>;
};
