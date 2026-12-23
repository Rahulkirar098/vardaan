import React from 'react';
import { View } from 'react-native';
import { AppButton } from '../AppButton';
import { AppModal } from '../AppModal';
import { AppText } from '../AppText';
import { styles } from './styles';
import type { AppConfirmDialogProps } from './types';

export function AppConfirmDialog({
  visible,
  onClose,
  onConfirm,
  title,
  message,
  description,
  confirmLabel = 'Confirm',
  cancelLabel = 'Cancel',
  destructive = false,
  loading = false,
  loadingLabel,
  closeOnBackdropPress = !loading,
  closeOnBackButton = !loading,
  children,
  style,
  testID,
  confirmTestID,
  cancelTestID,
}: AppConfirmDialogProps) {
  const resolvedDescription = description ?? message;

  return (
    <AppModal
      closeOnBackButton={closeOnBackButton}
      closeOnBackdropPress={closeOnBackdropPress}
      description={children ? undefined : resolvedDescription}
      onClose={onClose}
      size="small"
      style={style}
      testID={testID}
      title={title}
      visible={visible}
      footer={
        <View style={styles.footerRow}>
          <AppButton
            disabled={loading}
            onPress={onClose}
            size="small"
            testID={cancelTestID}
            title={cancelLabel}
            variant="outline"
          />
          <AppButton
            disabled={loading}
            loading={loading}
            onPress={onConfirm}
            size="small"
            testID={confirmTestID}
            title={loading && loadingLabel ? loadingLabel : confirmLabel}
            variant={destructive ? 'danger' : 'primary'}
          />
        </View>
      }
    >
      {children ? (
        <View style={styles.body}>
          {resolvedDescription ? (
            <AppText color="textSecondary" variant="bodySmall">
              {resolvedDescription}
            </AppText>
          ) : null}
          {children}
        </View>
      ) : null}
    </AppModal>
  );
}

export type { AppConfirmDialogProps } from './types';
export default AppConfirmDialog;
