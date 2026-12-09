import React from 'react';
import { NavigationContext } from '@react-navigation/native';

/**
 * Runs `callback` on mount (and when its identity changes) and re-runs it
 * whenever a previously blurred React Navigation screen regains focus.
 * Safe when rendered outside `<NavigationContainer>` (such as in unit tests).
 */
export function useFocusRefetch(callback: () => void): void {
  const navigation = React.useContext(NavigationContext);
  const callbackRef = React.useRef(callback);
  const hasBlurredRef = React.useRef(false);
  const skipInitialFocusEventRef = React.useRef(true);

  React.useEffect(() => {
    callbackRef.current = callback;
    callback();
  }, [callback]);

  React.useEffect(() => {
    if (!navigation || typeof navigation.addListener !== 'function') {
      return undefined;
    }

    const unsubscribeBlur = navigation.addListener('blur', () => {
      hasBlurredRef.current = true;
      skipInitialFocusEventRef.current = false;
    });

    const unsubscribeFocus = navigation.addListener('focus', () => {
      if (skipInitialFocusEventRef.current && !hasBlurredRef.current) {
        skipInitialFocusEventRef.current = false;
        return;
      }

      hasBlurredRef.current = false;
      callbackRef.current();
    });

    return () => {
      unsubscribeBlur();
      unsubscribeFocus();
    };
  }, [navigation]);
}
