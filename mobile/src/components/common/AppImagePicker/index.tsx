import React, { useEffect, useMemo, useState } from 'react';
import { Image, View } from 'react-native';
import { Image as ImageIcon, RefreshCw, X } from 'lucide-react-native';
import { colors } from '../../../theme';
import { AppButton } from '../AppButton';
import { AppIcon } from '../AppIcon';
import { AppIconButton } from '../AppIconButton';
import { AppLoader } from '../AppLoader';
import { AppText } from '../AppText';
import { styles } from './styles';
import type { AppImagePickerProps, AppPickedImage } from './types';

function formatBytes(bytes?: number): string | null {
  if (bytes === undefined || !Number.isFinite(bytes) || bytes < 0) {
    return null;
  }
  if (bytes < 1024) {
    return `${bytes} B`;
  }
  if (bytes < 1024 * 1024) {
    return `${(bytes / 1024).toFixed(1)} KB`;
  }
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

function validateImage(
  image: AppPickedImage | null,
  maxFileSizeBytes?: number,
  maxWidth?: number,
  maxHeight?: number,
): string | undefined {
  if (!image) return undefined;

  if (
    maxFileSizeBytes !== undefined &&
    image.fileSizeBytes !== undefined &&
    image.fileSizeBytes > maxFileSizeBytes
  ) {
    const limitLabel = formatBytes(maxFileSizeBytes) ?? `${maxFileSizeBytes} B`;
    return `Selected image exceeds the ${limitLabel} size limit.`;
  }

  if (maxWidth !== undefined && image.width !== undefined && image.width > maxWidth) {
    return `Image width (${image.width}px) exceeds maximum ${maxWidth}px.`;
  }

  if (
    maxHeight !== undefined &&
    image.height !== undefined &&
    image.height > maxHeight
  ) {
    return `Image height (${image.height}px) exceeds maximum ${maxHeight}px.`;
  }

  return undefined;
}

export function AppImagePicker({
  label,
  value,
  onSelectPress,
  onRemove,
  maxFileSizeBytes,
  maxWidth,
  maxHeight,
  quality,
  loading = false,
  disabled = false,
  required = false,
  error,
  helperText,
  placeholder = 'No image selected',
  buttonLabel,
  accessibilityLabel,
  style,
  testID,
}: AppImagePickerProps) {
  const [hasLoadError, setHasLoadError] = useState(false);

  useEffect(() => {
    setHasLoadError(false);
  }, [value?.uri]);

  const constraintError = useMemo(
    () => validateImage(value, maxFileSizeBytes, maxWidth, maxHeight),
    [maxFileSizeBytes, maxHeight, maxWidth, value],
  );
  const loadErrorMessage = hasLoadError
    ? 'Unable to load image preview.'
    : undefined;
  const resolvedError = error || constraintError || loadErrorMessage;
  const hasError = Boolean(resolvedError);

  const metaParts: string[] = [];
  if (value?.width && value?.height) {
    metaParts.push(`${value.width}×${value.height}px`);
  }
  const formattedSize = formatBytes(value?.fileSizeBytes);
  if (formattedSize) {
    metaParts.push(formattedSize);
  }
  if (quality !== undefined) {
    metaParts.push(`Quality ${Math.round(Math.min(1, Math.max(0, quality)) * 100)}%`);
  }

  const selectTitle = buttonLabel ?? (value ? 'Change Image' : 'Choose Image');

  return (
    <View style={[styles.wrapper, style]} testID={testID}>
      {label ? (
        <AppText
          variant="label"
          color={hasError ? 'error' : disabled ? 'textDisabled' : 'textPrimary'}
        >
          {label}
          {required ? (
            <AppText variant="label" color="error">
              {' *'}
            </AppText>
          ) : null}
        </AppText>
      ) : null}

      <View
        style={[
          styles.previewCard,
          hasError ? styles.previewCardError : undefined,
        ]}
      >
        {value ? (
          <>
            <View style={styles.imageFrame}>
              {!hasLoadError ? (
                <Image
                  source={{ uri: value.uri }}
                  resizeMode="cover"
                  onError={() => setHasLoadError(true)}
                  style={styles.image}
                  accessibilityLabel={
                    accessibilityLabel ?? value.fileName ?? 'Selected image preview'
                  }
                  testID={testID ? `${testID}-preview` : undefined}
                />
              ) : (
                <View style={styles.emptyBox}>
                  <AppIcon
                    icon={ImageIcon}
                    size="xl"
                    color={colors.textDisabled}
                  />
                  <AppText variant="caption" color="error">
                    Preview unavailable
                  </AppText>
                </View>
              )}

              <View style={styles.removeBadge}>
                <AppIconButton
                  icon={X}
                  accessibilityLabel="Remove selected image"
                  variant="danger"
                  size="small"
                  disabled={disabled || loading}
                  onPress={onRemove}
                  testID={testID ? `${testID}-remove` : undefined}
                />
              </View>
            </View>

            <View style={styles.footerRow}>
              <View style={styles.metaCol}>
                <AppText
                  variant="bodySmall"
                  weight="semibold"
                  color="textPrimary"
                  numberOfLines={1}
                >
                  {value.fileName ?? 'Selected image'}
                </AppText>
                {metaParts.length > 0 ? (
                  <AppText variant="caption" color="textSecondary" numberOfLines={1}>
                    {metaParts.join(' · ')}
                  </AppText>
                ) : null}
              </View>

              <AppButton
                title={selectTitle}
                variant="outline"
                size="small"
                disabled={disabled || loading}
                leftIcon={
                  <AppIcon
                    icon={RefreshCw}
                    size="xs"
                    color={disabled ? colors.textDisabled : colors.primary}
                  />
                }
                onPress={onSelectPress}
                testID={testID ? `${testID}-select` : undefined}
              />
            </View>
          </>
        ) : (
          <View style={styles.emptyBox}>
            <AppIcon icon={ImageIcon} size="xl" color={colors.textDisabled} />
            <AppText variant="bodySmall" color="textSecondary">
              {placeholder}
            </AppText>
            <AppButton
              title={selectTitle}
              variant="outline"
              size="small"
              disabled={disabled || loading}
              onPress={onSelectPress}
              testID={testID ? `${testID}-select` : undefined}
            />
          </View>
        )}

        {loading ? (
          <View
            style={styles.loadingOverlay}
            testID={testID ? `${testID}-loading` : undefined}
          >
            <AppLoader size="medium" message="Processing image..." />
          </View>
        ) : null}
      </View>

      {resolvedError ? (
        <AppText
          accessibilityRole="alert"
          variant="caption"
          color="error"
          testID={testID ? `${testID}-error` : undefined}
        >
          {resolvedError}
        </AppText>
      ) : helperText ? (
        <AppText variant="caption" color="textSecondary">
          {helperText}
        </AppText>
      ) : null}
    </View>
  );
}

export type { AppImagePickerProps, AppPickedImage } from './types';
export default AppImagePicker;
