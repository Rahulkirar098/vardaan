import React, {
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from 'react';
import {
  Modal,
  Pressable,
  useWindowDimensions,
  View,
  type LayoutChangeEvent,
} from 'react-native';
import { SafeAreaInsetsContext } from 'react-native-safe-area-context';
import { colors } from '../../../theme';
import { AppDivider } from '../AppDivider';
import { AppIcon } from '../AppIcon';
import { AppText } from '../AppText';
import {
  DEFAULT_MENU_WIDTH,
  SCREEN_EDGE_MARGIN,
  styles,
  TRIGGER_GAP,
} from './styles';
import type { AppMenuItem, AppMenuPlacement, AppMenuProps } from './types';

interface AnchorRect {
  x: number;
  y: number;
  width: number;
  height: number;
}

const DEFAULT_INSETS = { top: 0, bottom: 0, left: 0, right: 0 };

function clamp(value: number, min: number, max: number): number {
  if (max < min) return min;
  return Math.min(Math.max(value, min), max);
}

function computeMenuPosition(
  anchor: AnchorRect,
  menuSize: { width: number; height: number },
  windowSize: { width: number; height: number },
  insets: { top: number; bottom: number; left: number; right: number },
  placement: AppMenuPlacement,
): { top: number; left: number } {
  const minLeft = SCREEN_EDGE_MARGIN + insets.left;
  const maxLeft =
    windowSize.width - menuSize.width - SCREEN_EDGE_MARGIN - insets.right;
  const alignEnd = placement.endsWith('end');
  const rawLeft = alignEnd
    ? anchor.x + anchor.width - menuSize.width
    : anchor.x;
  const left = clamp(rawLeft, minLeft, maxLeft);

  const minTop = SCREEN_EDGE_MARGIN + insets.top;
  const maxTop =
    windowSize.height - menuSize.height - SCREEN_EDGE_MARGIN - insets.bottom;
  const preferTop = placement.startsWith('top');
  const belowTop = anchor.y + anchor.height + TRIGGER_GAP;
  const aboveTop = anchor.y - menuSize.height - TRIGGER_GAP;

  let rawTop = preferTop ? aboveTop : belowTop;
  if (!preferTop && belowTop > maxTop && aboveTop >= minTop) {
    rawTop = aboveTop;
  } else if (preferTop && aboveTop < minTop && belowTop <= maxTop) {
    rawTop = belowTop;
  }

  return {
    top: clamp(rawTop, minTop, maxTop),
    left,
  };
}

export function AppMenu({
  items,
  trigger,
  renderTrigger,
  visible,
  defaultVisible = false,
  onOpen,
  onClose,
  onSelect,
  closeOnSelect = true,
  placement = 'bottom-start',
  menuWidth = DEFAULT_MENU_WIDTH,
  accessibilityLabel = 'Contextual menu',
  style,
  menuStyle,
  testID,
}: AppMenuProps) {
  const { width: windowWidth, height: windowHeight } = useWindowDimensions();
  const insets = useContext(SafeAreaInsetsContext) ?? DEFAULT_INSETS;
  const isControlled = visible !== undefined;
  const [internalVisible, setInternalVisible] = useState(defaultVisible);
  const isOpen = isControlled ? visible : internalVisible;

  const triggerRef = useRef<React.ComponentRef<typeof View> | null>(null);
  const [anchor, setAnchor] = useState<AnchorRect>({
    x: SCREEN_EDGE_MARGIN + insets.left,
    y: SCREEN_EDGE_MARGIN + insets.top + 48,
    width: 120,
    height: 40,
  });
  const [measuredHeight, setMeasuredHeight] = useState(
    Math.max(48, items.length * 44 + 12),
  );

  const measureAnchor = useCallback(() => {
    const node = triggerRef.current;
    if (!node || typeof node.measureInWindow !== 'function') {
      return;
    }
    node.measureInWindow(
      (x: number, y: number, width: number, height: number) => {
        if (
          Number.isFinite(x) &&
          Number.isFinite(y) &&
          Number.isFinite(width) &&
          Number.isFinite(height) &&
          (width > 0 || height > 0)
        ) {
          setAnchor({ x, y, width, height });
        }
      },
    );
  }, []);

  useEffect(() => {
    if (isOpen) {
      measureAnchor();
    }
  }, [isOpen, measureAnchor]);

  const open = useCallback(() => {
    measureAnchor();
    if (!isControlled) {
      setInternalVisible(true);
    }
    onOpen?.();
  }, [isControlled, measureAnchor, onOpen]);

  const close = useCallback(() => {
    if (!isControlled) {
      setInternalVisible(false);
    }
    onClose?.();
  }, [isControlled, onClose]);

  const toggle = useCallback(() => {
    if (isOpen) {
      close();
    } else {
      open();
    }
  }, [close, isOpen, open]);

  const handleSelectItem = (item: AppMenuItem, index: number) => {
    if (item.disabled) {
      return;
    }
    item.onPress?.();
    onSelect?.(item, index);
    if (closeOnSelect) {
      close();
    }
  };

  const handleMenuLayout = (event: LayoutChangeEvent) => {
    const { height } = event.nativeEvent.layout;
    if (height > 0 && Math.abs(height - measuredHeight) > 1) {
      setMeasuredHeight(height);
    }
  };

  const position = computeMenuPosition(
    anchor,
    { width: menuWidth, height: measuredHeight },
    { width: windowWidth, height: windowHeight },
    insets,
    placement,
  );

  return (
    <View style={[styles.triggerContainer, style]} testID={testID}>
      <View
        ref={triggerRef}
        collapsable={false}
        testID={testID ? `${testID}-trigger-wrapper` : undefined}
      >
        {renderTrigger ? (
          renderTrigger({ visible: isOpen, open, close, toggle })
        ) : isControlled ? (
          trigger
        ) : (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={accessibilityLabel}
            accessibilityState={{ expanded: isOpen }}
            onPress={toggle}
            testID={testID ? `${testID}-trigger` : undefined}
          >
            {trigger}
          </Pressable>
        )}
      </View>

      <Modal
        visible={isOpen}
        transparent
        animationType="fade"
        statusBarTranslucent
        onRequestClose={close}
        testID={testID ? `${testID}-modal` : undefined}
      >
        <Pressable
          accessibilityLabel="Close menu"
          accessibilityRole="button"
          onPress={close}
          style={styles.backdrop}
          testID={testID ? `${testID}-backdrop` : undefined}
        >
          <View
            accessibilityLabel={accessibilityLabel}
            accessibilityRole="menu"
            accessibilityViewIsModal
            onLayout={handleMenuLayout}
            onStartShouldSetResponder={() => true}
            style={[
              styles.menuContainer,
              {
                width: menuWidth,
                top: position.top,
                left: position.left,
              },
              menuStyle,
            ]}
            testID={testID ? `${testID}-surface` : undefined}
          >
            {items.map((item, index) => {
              const isDisabled = Boolean(item.disabled);
              const isDestructive = Boolean(item.destructive);
              const isLast = index === items.length - 1;
              const textColor = isDisabled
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
                <React.Fragment key={item.id ?? `${item.label}-${index}`}>
                  <Pressable
                    accessibilityLabel={item.accessibilityLabel ?? item.label}
                    accessibilityRole="menuitem"
                    accessibilityState={{ disabled: isDisabled }}
                    disabled={isDisabled}
                    onPress={() => handleSelectItem(item, index)}
                    style={({ pressed }) => [
                      styles.menuItem,
                      pressed && !isDisabled
                        ? isDestructive
                          ? styles.menuItemDestructivePressed
                          : styles.menuItemPressed
                        : undefined,
                      isDisabled ? styles.menuItemDisabled : undefined,
                    ]}
                    testID={
                      item.testID ??
                      (testID ? `${testID}-item-${index}` : undefined)
                    }
                  >
                    {item.icon ? (
                      <AppIcon icon={item.icon} size="sm" color={iconColor} />
                    ) : null}
                    <AppText
                      variant="bodySmall"
                      weight={isDestructive ? 'semibold' : 'medium'}
                      color={textColor}
                      numberOfLines={1}
                      style={styles.menuItemLabel}
                    >
                      {item.label}
                    </AppText>
                  </Pressable>
                  {!isLast ? <AppDivider spacing={0} /> : null}
                </React.Fragment>
              );
            })}
          </View>
        </Pressable>
      </Modal>
    </View>
  );
}

export type {
  AppMenuItem,
  AppMenuPlacement,
  AppMenuProps,
  AppMenuTriggerRenderProps,
} from './types';
export default AppMenu;
