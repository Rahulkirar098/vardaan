import React, {
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from 'react';
import {
  Animated,
  Modal,
  Pressable,
  ScrollView,
  useWindowDimensions,
  View,
} from 'react-native';
import { SafeAreaInsetsContext } from 'react-native-safe-area-context';
import { X } from 'lucide-react-native';
import { colors, spacing } from '../../../theme';
import { AppDivider } from '../AppDivider';
import { AppIcon } from '../AppIcon';
import { AppText } from '../AppText';
import { styles } from './styles';
import type { AppBottomSheetProps } from './types';

const DEFAULT_INSETS = { top: 0, bottom: 0, left: 0, right: 0 };
const CLOSE_HIT_SLOP = { top: 8, bottom: 8, left: 8, right: 8 };
const ANIMATION_DURATION = 220;

export function AppBottomSheet({
  visible,
  onClose,
  title,
  subtitle,
  children,
  footer,
  showHandle = true,
  showCloseButton = true,
  closeOnBackdropPress = true,
  closeOnBackButton = true,
  scrollable = true,
  maxHeight,
  accessibilityLabel,
  style,
  contentStyle,
  testID,
}: AppBottomSheetProps) {
  const { height: windowHeight } = useWindowDimensions();
  const insets = useContext(SafeAreaInsetsContext) ?? DEFAULT_INSETS;
  const resolvedMaxHeight =
    maxHeight ?? Math.max(240, Math.round((windowHeight - insets.top) * 0.85));

  const [isRendered, setIsRendered] = useState(visible);
  const progress = useRef(new Animated.Value(visible ? 1 : 0)).current;
  const activeAnimationRef = useRef<Animated.CompositeAnimation | null>(null);
  const isClosingRef = useRef(false);

  useEffect(() => {
    activeAnimationRef.current?.stop();

    if (visible) {
      isClosingRef.current = false;
      setIsRendered(true);
      const openAnim = Animated.timing(progress, {
        toValue: 1,
        duration: ANIMATION_DURATION,
        useNativeDriver: true,
      });
      activeAnimationRef.current = openAnim;
      openAnim.start();
    } else if (isRendered) {
      const closeAnim = Animated.timing(progress, {
        toValue: 0,
        duration: ANIMATION_DURATION,
        useNativeDriver: true,
      });
      activeAnimationRef.current = closeAnim;
      closeAnim.start(({ finished }) => {
        if (finished) {
          setIsRendered(false);
        }
      });
    }

    return () => {
      activeAnimationRef.current?.stop();
    };
  }, [isRendered, progress, visible]);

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

  const backdropOpacity = progress;
  const sheetTranslateY = progress.interpolate({
    inputRange: [0, 1],
    outputRange: [resolvedMaxHeight, 0],
  });

  const hasHeader = Boolean(title || subtitle || showCloseButton);
  const bottomPadding = Math.max(insets.bottom, spacing.md);
  const sheetDynamicStyle = {
    maxHeight: resolvedMaxHeight,
    paddingBottom: footer ? 0 : bottomPadding,
    transform: [{ translateY: sheetTranslateY }],
  };
  const footerDynamicStyle = { paddingBottom: bottomPadding };

  return (
    <Modal
      visible={isRendered}
      transparent
      animationType="none"
      statusBarTranslucent
      onRequestClose={handleHardwareBack}
      testID={testID}
    >
      <View style={styles.overlay}>
        <Pressable
          accessibilityLabel="Close bottom sheet backdrop"
          accessibilityRole="button"
          onPress={handleBackdropPress}
          style={styles.backdropPressable}
          testID={testID ? `${testID}-backdrop` : undefined}
        >
          <Animated.View
            style={[styles.backdrop, { opacity: backdropOpacity }]}
          />
        </Pressable>

        <Animated.View
          accessibilityLabel={accessibilityLabel ?? title ?? 'Bottom sheet'}
          accessibilityViewIsModal
          style={[styles.sheet, sheetDynamicStyle, style]}
          testID={testID ? `${testID}-container` : undefined}
        >
          {showHandle ? (
            <View style={styles.handleRow}>
              <View style={styles.handleBar} />
            </View>
          ) : null}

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
                  {subtitle ? (
                    <AppText variant="bodySmall" color="textSecondary">
                      {subtitle}
                    </AppText>
                  ) : null}
                </View>

                {showCloseButton ? (
                  <Pressable
                    accessibilityLabel="Close bottom sheet"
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
              testID={testID ? `${testID}-scroll` : undefined}
            >
              {children}
            </ScrollView>
          ) : (
            <View style={[styles.bodyContent, contentStyle]}>{children}</View>
          )}

          {footer ? (
            <View style={[styles.footer, footerDynamicStyle]}>{footer}</View>
          ) : null}
        </Animated.View>
      </View>
    </Modal>
  );
}

export type { AppBottomSheetProps } from './types';
export default AppBottomSheet;
