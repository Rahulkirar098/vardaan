import React, { useEffect, useState } from 'react';
import { Image, View } from 'react-native';
import type { ColorValue } from 'react-native';
import { User } from 'lucide-react-native';
import { colors, type ColorToken } from '../../../theme';
import { AppIcon } from '../AppIcon';
import { AppText } from '../AppText';
import {
  AVATAR_DIMENSIONS,
  AVATAR_FONT_SIZES,
  AVATAR_ICON_SIZES,
  STATUS_COLORS,
  STATUS_DOT_SIZES,
  styles,
} from './styles';
import type { AppAvatarProps } from './types';

function resolveColorValue(color?: ColorToken | ColorValue): ColorValue | undefined {
  if (color === undefined) {
    return undefined;
  }
  if (typeof color === 'string' && color in colors) {
    return colors[color as ColorToken];
  }
  return color;
}

function deriveInitials(name?: string, explicitInitials?: string): string {
  const manual = explicitInitials?.trim();
  if (manual) {
    return manual.slice(0, 2).toUpperCase();
  }

  const trimmedName = name?.trim();
  if (!trimmedName) {
    return '';
  }

  const words = trimmedName.split(/\s+/).filter(Boolean);
  if (words.length === 1) {
    return words[0].charAt(0).toUpperCase();
  }
  return `${words[0].charAt(0)}${words[words.length - 1].charAt(0)}`.toUpperCase();
}

export function AppAvatar({
  source,
  name,
  initials,
  size = 'medium',
  backgroundColor,
  textColor = 'primaryDark',
  status,
  showStatus = true,
  accessibilityLabel,
  style,
  imageStyle,
  testID,
}: AppAvatarProps) {
  const [hasImageError, setHasImageError] = useState(false);

  useEffect(() => {
    setHasImageError(false);
  }, [source]);

  const dimension = AVATAR_DIMENSIONS[size];
  const fontSize = AVATAR_FONT_SIZES[size];
  const dotSize = STATUS_DOT_SIZES[size];
  const resolvedBackground = resolveColorValue(backgroundColor);
  const resolvedInitials = deriveInitials(name, initials);
  const shouldRenderImage = Boolean(source) && !hasImageError;
  const shouldRenderStatus = Boolean(status) && showStatus;

  return (
    <View
      accessibilityLabel={accessibilityLabel ?? name ?? 'Avatar'}
      accessibilityRole="image"
      style={[styles.wrapper, style]}
      testID={testID}
    >
      <View
        style={[
          styles.container,
          {
            width: dimension,
            height: dimension,
          },
          resolvedBackground ? { backgroundColor: resolvedBackground } : undefined,
        ]}
      >
        {shouldRenderImage && source ? (
          <Image
            source={source}
            resizeMode="cover"
            onError={() => setHasImageError(true)}
            style={[styles.image, imageStyle]}
            testID={testID ? `${testID}-image` : undefined}
          />
        ) : resolvedInitials ? (
          <AppText
            variant="body"
            weight="semibold"
            color={textColor}
            numberOfLines={1}
            style={{ fontSize, lineHeight: Math.round(fontSize * 1.2) }}
            testID={testID ? `${testID}-initials` : undefined}
          >
            {resolvedInitials}
          </AppText>
        ) : (
          <AppIcon
            icon={User}
            size={AVATAR_ICON_SIZES[size]}
            color={colors[textColor]}
          />
        )}
      </View>

      {shouldRenderStatus && status ? (
        <View
          style={[
            styles.statusDot,
            {
              width: dotSize,
              height: dotSize,
              backgroundColor: STATUS_COLORS[status],
            },
          ]}
          testID={testID ? `${testID}-status` : undefined}
        />
      ) : null}
    </View>
  );
}

export type { AppAvatarProps, AppAvatarSize, AppAvatarStatus } from './types';
export default AppAvatar;
