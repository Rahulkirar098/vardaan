import React, { useMemo } from 'react';
import { View } from 'react-native';
import { FileText, Trash2, Upload } from 'lucide-react-native';
import { colors } from '../../../theme';
import { AppButton } from '../AppButton';
import { AppCard } from '../AppCard';
import { AppIcon } from '../AppIcon';
import { AppIconButton } from '../AppIconButton';
import { AppText } from '../AppText';
import { styles } from './styles';
import type { AppFilePickerProps, AppPickedFile } from './types';

function formatFileSize(bytes?: number): string | null {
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

function getFileExtension(name: string): string {
  const parts = name.trim().toLowerCase().split('.');
  return parts.length > 1 ? `.${parts[parts.length - 1]}` : '';
}

function isFileTypeAllowed(file: AppPickedFile, allowedTypes: string[]): boolean {
  const ext = getFileExtension(file.name);
  const mime = file.mimeType?.toLowerCase() ?? '';

  return allowedTypes.some(rawPattern => {
    const pattern = rawPattern.trim().toLowerCase();
    if (!pattern) return false;
    if (pattern.startsWith('.')) {
      return ext === pattern;
    }
    if (pattern.endsWith('/*')) {
      const prefix = pattern.slice(0, -1);
      return mime.startsWith(prefix);
    }
    if (pattern.includes('/')) {
      return mime === pattern;
    }
    return ext === `.${pattern}`;
  });
}

function validateFileList(
  files: AppPickedFile[],
  allowedTypes?: string[],
  maxFileSizeBytes?: number,
  maxFiles?: number,
): string | undefined {
  if (maxFiles !== undefined && files.length > maxFiles) {
    return `Maximum ${maxFiles} file${maxFiles === 1 ? '' : 's'} allowed.`;
  }

  for (const file of files) {
    if (
      allowedTypes &&
      allowedTypes.length > 0 &&
      !isFileTypeAllowed(file, allowedTypes)
    ) {
      return `"${file.name}" does not match allowed file types (${allowedTypes.join(', ')}).`;
    }
    if (
      maxFileSizeBytes !== undefined &&
      file.sizeBytes !== undefined &&
      file.sizeBytes > maxFileSizeBytes
    ) {
      const maxLabel = formatFileSize(maxFileSizeBytes) ?? `${maxFileSizeBytes} B`;
      return `"${file.name}" exceeds the ${maxLabel} size limit.`;
    }
  }

  return undefined;
}

export function AppFilePicker({
  label,
  files,
  onSelectPress,
  onRemoveFile,
  allowedTypes,
  maxFileSizeBytes,
  multiple = false,
  maxFiles,
  loading = false,
  disabled = false,
  required = false,
  error,
  helperText,
  buttonLabel,
  emptyText = 'No file selected yet',
  accessibilityLabel,
  style,
  testID,
}: AppFilePickerProps) {
  const validationError = useMemo(
    () => validateFileList(files, allowedTypes, maxFileSizeBytes, maxFiles),
    [allowedTypes, files, maxFileSizeBytes, maxFiles],
  );
  const resolvedError = error || validationError;
  const hasError = Boolean(resolvedError);
  const resolvedButtonLabel =
    buttonLabel ??
    (multiple ? 'Choose Files' : files.length > 0 ? 'Replace File' : 'Choose File');

  return (
    <View style={[styles.wrapper, style]} testID={testID}>
      {label ? (
        <View style={styles.labelRow}>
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
        </View>
      ) : null}

      <View
        style={[
          styles.dropzone,
          hasError ? styles.dropzoneError : undefined,
          disabled ? styles.dropzoneDisabled : undefined,
        ]}
      >
        <AppButton
          title={resolvedButtonLabel}
          variant="outline"
          size="small"
          disabled={disabled}
          loading={loading}
          leftIcon={
            <AppIcon
              icon={Upload}
              size="sm"
              color={disabled ? colors.textDisabled : colors.primary}
            />
          }
          accessibilityLabel={accessibilityLabel ?? resolvedButtonLabel}
          onPress={onSelectPress}
          testID={testID ? `${testID}-select-button` : undefined}
        />

        {files.length === 0 ? (
          <AppText variant="caption" color="textSecondary" align="center">
            {emptyText}
          </AppText>
        ) : null}
      </View>

      {files.length > 0 ? (
        <View style={styles.fileList}>
          {files.map((file, index) => {
            const sizeLabel = formatFileSize(file.sizeBytes);
            const metaParts = [file.mimeType, sizeLabel].filter(Boolean);

            return (
              <AppCard
                key={file.id ?? `${file.name}-${index}`}
                variant="outlined"
                padding="sm"
                testID={testID ? `${testID}-file-${index}` : undefined}
              >
                <View style={styles.fileRow}>
                  <View style={styles.fileLeading}>
                    <View style={styles.fileIconBox}>
                      <AppIcon
                        icon={FileText}
                        size="sm"
                        color={colors.primary}
                      />
                    </View>
                    <View style={styles.fileTextCol}>
                      <AppText
                        variant="bodySmall"
                        weight="semibold"
                        color="textPrimary"
                        numberOfLines={1}
                      >
                        {file.name}
                      </AppText>
                      {metaParts.length > 0 ? (
                        <AppText
                          variant="caption"
                          color="textSecondary"
                          numberOfLines={1}
                        >
                          {metaParts.join(' · ')}
                        </AppText>
                      ) : null}
                    </View>
                  </View>

                  <AppIconButton
                    icon={Trash2}
                    accessibilityLabel={`Remove ${file.name}`}
                    variant="ghost"
                    size="small"
                    iconColor="error"
                    disabled={disabled}
                    onPress={() => onRemoveFile(file, index)}
                    testID={testID ? `${testID}-remove-${index}` : undefined}
                  />
                </View>
              </AppCard>
            );
          })}
        </View>
      ) : null}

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

export type { AppFilePickerProps, AppPickedFile } from './types';
export default AppFilePicker;
