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
import { AppText } from '../AppText';
import {
  DEFAULT_TOOLTIP_MAX_WIDTH,
  styles,
  TOOLTIP_GAP,
  TOOLTIP_SCREEN_MARGIN,
} from './styles';
import type { AppTooltipPlacement, AppTooltipProps } from './types';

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

function resolveTooltipPosition(
  anchor: AnchorRect,
  bubbleSize: { width: number; height: number },
  windowSize: { width: number; height: number },
  insets: { top: number; bottom: number; left: number; right: number },
  placement: AppTooltipPlacement,
): { top: number; left: number; resolvedPlacement: AppTooltipPlacement } {
  const minLeft = TOOLTIP_SCREEN_MARGIN + insets.left;
  const maxLeft =
    windowSize.width -
    bubbleSize.width -
    TOOLTIP_SCREEN_MARGIN -
    insets.right;
  const minTop = TOOLTIP_SCREEN_MARGIN + insets.top;
  const maxTop =
    windowSize.height -
    bubbleSize.height -
    TOOLTIP_SCREEN_MARGIN -
    insets.bottom;

  const centeredLeft = anchor.x + anchor.width / 2 - bubbleSize.width / 2;
  const centeredTop = anchor.y + anchor.height / 2 - bubbleSize.height / 2;

  const topCandidate = anchor.y - bubbleSize.height - TOOLTIP_GAP;
  const bottomCandidate = anchor.y + anchor.height + TOOLTIP_GAP;
  const leftCandidate = anchor.x - bubbleSize.width - TOOLTIP_GAP;
  const rightCandidate = anchor.x + anchor.width + TOOLTIP_GAP;

  let resolvedPlacement = placement;
  let rawTop = topCandidate;
  let rawLeft = centeredLeft;

  if (placement === 'top') {
    if (topCandidate < minTop && bottomCandidate <= maxTop) {
      resolvedPlacement = 'bottom';
      rawTop = bottomCandidate;
    } else {
      rawTop = topCandidate;
    }
  } else if (placement === 'bottom') {
    if (bottomCandidate > maxTop && topCandidate >= minTop) {
      resolvedPlacement = 'top';
      rawTop = topCandidate;
    } else {
      rawTop = bottomCandidate;
    }
  } else if (placement === 'left') {
    rawTop = centeredTop;
    if (leftCandidate < minLeft && rightCandidate <= maxLeft) {
      resolvedPlacement = 'right';
      rawLeft = rightCandidate;
    } else {
      rawLeft = leftCandidate;
    }
  } else {
    rawTop = centeredTop;
    if (rightCandidate > maxLeft && leftCandidate >= minLeft) {
      resolvedPlacement = 'left';
      rawLeft = leftCandidate;
    } else {
      rawLeft = rightCandidate;
    }
  }

  return {
    top: clamp(rawTop, minTop, maxTop),
    left: clamp(rawLeft, minLeft, maxLeft),
    resolvedPlacement,
  };
}

export function AppTooltip({
  text,
  content,
  children,
  trigger,
  placement = 'top',
  visible,
  defaultVisible = false,
  onVisibleChange,
  toggleOnPress = true,
  maxWidth = DEFAULT_TOOLTIP_MAX_WIDTH,
  accessibilityLabel,
  style,
  tooltipStyle,
  testID,
}: AppTooltipProps) {
  const { width: windowWidth, height: windowHeight } = useWindowDimensions();
  const insets = useContext(SafeAreaInsetsContext) ?? DEFAULT_INSETS;
  const isControlled = visible !== undefined;
  const [internalVisible, setInternalVisible] = useState(defaultVisible);
  const isVisible = isControlled ? visible : internalVisible;

  const triggerRef = useRef<React.ComponentRef<typeof View> | null>(null);
  const [anchor, setAnchor] = useState<AnchorRect>({
    x: TOOLTIP_SCREEN_MARGIN + insets.left + 20,
    y: TOOLTIP_SCREEN_MARGIN + insets.top + 60,
    width: 100,
    height: 36,
  });
  const [bubbleSize, setBubbleSize] = useState({
    width: Math.min(maxWidth, 180),
    height: 40,
  });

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
    if (isVisible) {
      measureAnchor();
    }
  }, [isVisible, measureAnchor]);

  const setVisibility = useCallback(
    (next: boolean) => {
      if (next) {
        measureAnchor();
      }
      if (!isControlled) {
        setInternalVisible(next);
      }
      onVisibleChange?.(next);
    },
    [isControlled, measureAnchor, onVisibleChange],
  );

  const handleTriggerPress = useCallback(() => {
    if (!toggleOnPress) {
      return;
    }
    setVisibility(!isVisible);
  }, [isVisible, setVisibility, toggleOnPress]);

  const handleDismiss = useCallback(() => {
    setVisibility(false);
  }, [setVisibility]);

  const handleBubbleLayout = (event: LayoutChangeEvent) => {
    const { width, height } = event.nativeEvent.layout;
    if (
      width > 0 &&
      height > 0 &&
      (Math.abs(width - bubbleSize.width) > 1 ||
        Math.abs(height - bubbleSize.height) > 1)
    ) {
      setBubbleSize({ width, height });
    }
  };

  const position = resolveTooltipPosition(
    anchor,
    bubbleSize,
    { width: windowWidth, height: windowHeight },
    insets,
    placement,
  );

  const triggerElement = children ?? trigger;

  return (
    <View style={[styles.wrapper, style]} testID={testID}>
      <Pressable
        ref={triggerRef}
        collapsable={false}
        accessibilityRole="button"
        accessibilityLabel={accessibilityLabel ?? text}
        accessibilityHint={text}
        accessibilityState={{ expanded: isVisible }}
        onPress={handleTriggerPress}
        testID={testID ? `${testID}-trigger` : undefined}
      >
        {triggerElement}
      </Pressable>

      <Modal
        visible={isVisible}
        transparent
        animationType="fade"
        statusBarTranslucent
        onRequestClose={handleDismiss}
        testID={testID ? `${testID}-modal` : undefined}
      >
        <Pressable
          accessibilityLabel="Dismiss tooltip"
          accessibilityRole="button"
          onPress={handleDismiss}
          style={styles.backdrop}
          testID={testID ? `${testID}-backdrop` : undefined}
        >
          <View
            accessibilityLabel={text}
            accessibilityLiveRegion="polite"
            accessibilityRole="text"
            onLayout={handleBubbleLayout}
            style={[
              styles.bubble,
              {
                maxWidth,
                top: position.top,
                left: position.left,
              },
              tooltipStyle,
            ]}
            testID={testID ? `${testID}-bubble` : undefined}
          >
            {content ?? (
              <AppText variant="caption" weight="medium" color="white">
                {text}
              </AppText>
            )}
          </View>
        </Pressable>
      </Modal>
    </View>
  );
}

export type { AppTooltipPlacement, AppTooltipProps } from './types';
export default AppTooltip;
