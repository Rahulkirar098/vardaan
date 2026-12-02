import React from 'react';
import { Text } from 'react-native';
import { colors } from '../../../theme';
import { variantStyles, weightStyles } from './styles';
import type { AppTextProps } from './types';

export function AppText({
  variant = 'body',
  color = 'textPrimary',
  weight,
  align,
  style,
  allowFontScaling = true,
  numberOfLines,
  ellipsizeMode,
  children,
  ...textProps
}: AppTextProps) {
  return (
    <Text
      allowFontScaling={allowFontScaling}
      numberOfLines={numberOfLines}
      ellipsizeMode={ellipsizeMode}
      style={[
        variantStyles[variant],
        { color: colors[color] },
        weight ? weightStyles[weight] : undefined,
        align ? { textAlign: align } : undefined,
        style,
      ]}
      {...textProps}
    >
      {children}
    </Text>
  );
}

export type {
  AppTextAlign,
  AppTextProps,
  AppTextVariant,
  AppTextWeight,
} from './types';
export default AppText;
