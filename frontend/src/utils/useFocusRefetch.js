import { useEffect, useRef } from 'react';

/**
 * Web counterpart to mobile/src/utils/useFocusRefetch.ts.
 * Runs `callback` on mount (and when its identity changes) and re-runs it
 * when the browser tab/window becomes visible or focused again after losing focus.
 */
export function useFocusRefetch(callback) {
  const callbackRef = useRef(callback);
  const wasInactiveRef = useRef(false);

  useEffect(() => {
    callbackRef.current = callback;
    let cancelled = false;
    Promise.resolve().then(() => {
      if (!cancelled) {
        callback();
      }
    });
    return () => {
      cancelled = true;
    };
  }, [callback]);

  useEffect(() => {
    if (typeof document === 'undefined' || typeof window === 'undefined') {
      return undefined;
    }

    const triggerIfInactive = () => {
      if (wasInactiveRef.current && document.visibilityState === 'visible') {
        wasInactiveRef.current = false;
        callbackRef.current();
      }
    };

    const markInactive = () => {
      wasInactiveRef.current = true;
    };

    const handleVisibilityChange = () => {
      if (document.visibilityState === 'hidden') {
        markInactive();
      } else if (document.visibilityState === 'visible') {
        triggerIfInactive();
      }
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);
    window.addEventListener('blur', markInactive);
    window.addEventListener('focus', triggerIfInactive);

    return () => {
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      window.removeEventListener('blur', markInactive);
      window.removeEventListener('focus', triggerIfInactive);
    };
  }, []);
}

export default useFocusRefetch;
