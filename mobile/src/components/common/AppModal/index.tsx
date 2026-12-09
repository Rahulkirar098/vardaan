import React, { useCallback, useContext, useEffect, useRef } from 'react';
import { Modal, Pressable, ScrollView, View } from 'react-native';
import { SafeAreaInsetsContext } from 'react-native-safe-area-context';
import { X } from 'lucide-react-native';
import { colors, spacing } from '../../../theme';
import { AppDivider } from '../AppDivider';
import { AppIcon } from '../AppIcon';
import { AppText } from '../AppText';
import { MODAL_MAX_WIDTH, styles } from './styles';
import type { AppModalProps } from './types';

const DEFAULT_INSETS = { top: 0, bottom: 0, left: 0, right: 0 };
const CLOSE_HIT_SLOP = { top: 8, bottom: 8, left: 8, right: 8 };

export function AppModal({
  visible,
  onClose,
  title,
  description,
  children,
  footer,
  size = 'medium',
  showCloseButton = true,
  closeOnBackdropPress = true,
  closeOnBackButton = true,
  scrollable = true,
  accessibilityLabel,
  style,
  contentStyle,
  testID,
}: AppModalProps) {
  const insets = useContext(SafeAreaInsetsContext) ?? DEFAULT_INSETS;
  const isClosingRef = useRef(false);

  useEffect(() => {
    isClosingRef.current = false;
  }, [visible]);

  const requestClose = useCallback(() => {
    if (!visible || isClosingRef.current) {
      return;
    }
    isClosingRef.current = true;
    onClose();
  }, [onClose, visible]);

  const handleBackdropPress = useCallback(() => {
    if (!closeOnBackdropPress) {
      return;
    }
    requestClose();
  }, [closeOnBackdropPress, requestClose]);

  const handleHardwareBack = useCallback(() => {
    if (!closeOnBackButton) {
      return;
    }
    requestClose();
  }, [closeOnBackButton, requestClose]);

  const hasHeader = Boolean(title || description || showCloseButton);
  const maxWidth = MODAL_MAX_WIDTH[size];

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      statusBarTranslucent
      onRequestClose={handleHardwareBack}
      testID={testID}
    >
      <View
        style={[
          styles.overlay,
          size === 'full' ? styles.fullOverlay : undefined,
          {
            paddingTop: Math.max(insets.top, spacing.md),
            paddingBottom: Math.max(insets.bottom, spacing.md),
            paddingLeft: Math.max(insets.left, spacing.md),
            paddingRight: Math.max(insets.right, spacing.md),
          },
        ]}
      >
        <Pressable
          accessibilityLabel="Close dialog backdrop"
          accessibilityRole="button"
          onPress={handleBackdropPress}
          style={styles.backdrop}
          testID={testID ? `${testID}-backdrop` : undefined}
        />

        <View
          accessibilityLabel={accessibilityLabel ?? title ?? 'Dialog'}
          accessibilityViewIsModal
          style={[
            styles.dialog,
            { maxWidth },
            size === 'full' ? styles.fullDialog : undefined,
            style,
          ]}
          testID={testID ? `${testID}-card` : undefined}
        >
          {hasHeader ? (
            <>
              <View style={styles.header}>
                <View style={styles.headerText}>
                  {title ? (
                    <AppText
                      accessibilityRole="header"
                      variant="h3"
                      weight="semibold"
                      color="textPrimary"
                    >
                      {title}
                    </AppText>
                  ) : null}
                  {description ? (
                    <AppText variant="bodySmall" color="textSecondary">
                      {description}
                    </AppText>
                  ) : null}
                </View>

                {showCloseButton ? (
                  <Pressable
                    accessibilityLabel="Close dialog"
                    accessibilityRole="button"
                    hitSlop={CLOSE_HIT_SLOP}
                    onPress={requestClose}
                    style={({ pressed }) => [
                      styles.closeButton,
                      pressed ? styles.closeButtonPressed : undefined,
                    ]}
                    testID={testID ? `${testID}-close` : undefined}
                  >
                    <AppIcon icon={X} size="md" color={colors.textSecondary} />
                  </Pressable>
                ) : null}
              </View>
              <AppDivider spacing={0} />
            </>
          ) : null}

          {scrollable ? (
            <ScrollView
              bounces={false}
              keyboardShouldPersistTaps="handled"
              showsVerticalScrollIndicator
              style={styles.bodyScroll}
              contentContainerStyle={[styles.bodyContent, contentStyle]}
            >
              {children}
            </ScrollView>
          ) : (
            <View style={[styles.bodyContent, contentStyle]}>{children}</View>
          )}

          {footer ? <View style={styles.footer}>{footer}</View> : null}
        </View>
      </View>
    </Modal>
  );
}

export type { AppModalProps, AppModalSize } from './types';
export default AppModal;
