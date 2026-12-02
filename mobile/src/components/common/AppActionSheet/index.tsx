import React from 'react';
import { Pressable, View } from 'react-native';
import { colors } from '../../../theme';
import { AppBottomSheet } from '../AppBottomSheet';
import { AppButton } from '../AppButton';
import { AppDivider } from '../AppDivider';
import { AppIcon } from '../AppIcon';
import { AppText } from '../AppText';
import { styles } from './styles';
import type { AppActionSheetItem, AppActionSheetProps } from './types';

export function AppActionSheet({
  visible,
  onClose,
  title,
  description,
  actions,
  onSelect,
  showCancel = true,
  cancelLabel = 'Cancel',
  onCancel,
  closeOnSelect = true,
  closeOnBackdropPress = true,
  style,
  testID,
}: AppActionSheetProps) {
  const handleActionPress = (action: AppActionSheetItem, index: number) => {
    if (action.disabled) {
      return;
    }
    action.onPress?.();
    onSelect?.(action, index);
    if (closeOnSelect) {
      onClose();
    }
  };

  const handleCancel = () => {
    onCancel?.();
    onClose();
  };

  const footerContent = showCancel ? (
    <AppButton
      title={cancelLabel}
      variant="outline"
      fullWidth
      onPress={handleCancel}
      testID={testID ? `${testID}-cancel` : undefined}
    />
  ) : undefined;

  return (
    <AppBottomSheet
      visible={visible}
      onClose={onClose}
      title={title}
      subtitle={description}
      showCloseButton={false}
      closeOnBackdropPress={closeOnBackdropPress}
      footer={footerContent}
      contentStyle={styles.sheetBody}
      style={style}
      testID={testID}
    >
      <View>
        {actions.map((action, index) => {
          const isDisabled = Boolean(action.disabled);
          const isDestructive = Boolean(action.destructive);
          const isLast = index === actions.length - 1;
          const labelColor = isDisabled
            ? 'textDisabled'
            : isDestructive
              ? 'error'
              : 'textPrimary';
          const iconColor = isDisabled
            ? colors.textDisabled
            : isDestructive
              ? colors.error
              : colors.textSecondary;

          return (
            <React.Fragment key={action.id ?? `${action.label}-${index}`}>
              <Pressable
                accessibilityLabel={action.accessibilityLabel ?? action.label}
                accessibilityRole="button"
                accessibilityState={{ disabled: isDisabled }}
                disabled={isDisabled}
                onPress={() => handleActionPress(action, index)}
                style={({ pressed }) => [
                  styles.actionRow,
                  pressed && !isDisabled
                    ? isDestructive
                      ? styles.actionRowDestructivePressed
                      : styles.actionRowPressed
                    : undefined,
                  isDisabled ? styles.actionRowDisabled : undefined,
                ]}
                testID={
                  action.testID ??
                  (testID ? `${testID}-action-${index}` : undefined)
                }
              >
                {action.icon ? (
                  <AppIcon icon={action.icon} size="md" color={iconColor} />
                ) : null}

                <AppText
                  variant="body"
                  weight={isDestructive ? 'semibold' : 'medium'}
                  color={labelColor}
                  style={styles.actionLabel}
                >
                  {action.label}
                </AppText>
              </Pressable>

              {!isLast ? <AppDivider spacing={0} /> : null}
            </React.Fragment>
          );
        })}
      </View>
    </AppBottomSheet>
  );
}

export type { AppActionSheetItem, AppActionSheetProps } from './types';
export default AppActionSheet;
