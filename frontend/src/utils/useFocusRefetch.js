import { useEffect, useRef } from 'react';

/**
 * Web counterpart to mobile/src/utils/useFocusRefetch.ts.
 * Runs `callback` on mount (and when its identity changes) and re-runs it
 * when the browser tab becomes visible again after being hidden.
 */
export function useFocusRefetch(callback) {
  const callbackRef = useRef(callback);
  const wasHiddenRef = useRef(false);

  useEffect(() => {
    callbackRef.current = callback;
    callback();
  }, [callback]);

  useEffect(() => {
    if (typeof document === 'undefined') {
      return undefined;
    }

    const handleVisibilityChange = () => {
      if (document.visibilityState === 'hidden') {
        wasHiddenRef.current = true;
      } else if (document.visibilityState === 'visible' && wasHiddenRef.current) {
        wasHiddenRef.current = false;
        callbackRef.current();
      }
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);
    return () => {
      document.removeEventListener('visibilitychange', handleVisibilityChange);
    };
  }, []);
}

export default useFocusRefetch;
