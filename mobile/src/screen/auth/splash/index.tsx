import React from 'react';
import { AccessibilityInfo, Animated, StatusBar, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import { AppContainer, AppText } from '../../../components/common';
import { resetNavigation } from '../../../navigation/navigationRef';
import { routes } from '../../../navigation/routes';
import { useAppDispatch, type User } from '../../../redux';
import {
  setAuthenticated,
  setUnauthenticated,
} from '../../../redux/reducer/auth';
import { getCurrentUser, normalizeApiError } from '../../../services/api';
import { clearAuthToken, getAuthToken } from '../../../services/storage';
import { animationEasing, colors } from '../../../theme';
import styles from './styles';

const BRAND_NAME = 'VARDAAN';
const SUBTITLE_TEXT = 'Healthcare Workforce Management';

const BRAND_INITIAL_OFFSET_Y = 14;
const SUBTITLE_INITIAL_OFFSET_Y = 10;
const BRAND_DURATION_MS = 700;
const SUBTITLE_DURATION_MS = 650;
const STAGGER_DELAY_MS = 250;
const SETTLE_HOLD_MS = 150;

function SplashScreen() {
  const dispatch = useAppDispatch();
  const brandOpacity = React.useRef(new Animated.Value(0)).current;
  const brandTranslateY = React.useRef(
    new Animated.Value(BRAND_INITIAL_OFFSET_Y),
  ).current;
  const subtitleOpacity = React.useRef(new Animated.Value(0)).current;
  const subtitleTranslateY = React.useRef(
    new Animated.Value(SUBTITLE_INITIAL_OFFSET_Y),
  ).current;

  const activeAnimation = React.useRef<Animated.CompositeAnimation | null>(
    null,
  );
  const hasNavigatedRef = React.useRef(false);

  React.useEffect(() => {
    let isMounted = true;
    let preferenceChanged = false;
    let reduceMotion = false;
    let animationDone = false;
    let sessionDone = false;
    let restoredSession: { user: User; accessToken: string } | null = null;

    const completeStartup = () => {
      if (
        !isMounted ||
        hasNavigatedRef.current ||
        !animationDone ||
        !sessionDone
      ) {
        return;
      }

      if (restoredSession) {
        hasNavigatedRef.current = true;
        dispatch(setAuthenticated(restoredSession));
        return;
      }

      dispatch(setUnauthenticated());
      if (resetNavigation(routes.authentication.login)) {
        hasNavigatedRef.current = true;
      }
    };

    const restoreSession = async () => {
      try {
        const token = await getAuthToken();
        if (!token) {
          return;
        }

        const response = await getCurrentUser();
        if (response.data) {
          restoredSession = {
            user: response.data,
            accessToken: token,
          };
        }
      } catch (error) {
        const normalized = normalizeApiError(error);
        if (normalized.statusCode === 401 || normalized.statusCode === 403) {
          await clearAuthToken().catch(() => false);
        }
      } finally {
        sessionDone = true;
        completeStartup();
      }
    };

    restoreSession();

    const showImmediately = () => {
      activeAnimation.current?.stop();
      brandOpacity.setValue(1);
      brandTranslateY.setValue(0);
      subtitleOpacity.setValue(1);
      subtitleTranslateY.setValue(0);
      animationDone = true;
      completeStartup();
    };

    const playEntranceAnimation = () => {
      if (!isMounted || hasNavigatedRef.current) {
        return;
      }
      if (reduceMotion) {
        showImmediately();
        return;
      }

      activeAnimation.current?.stop();
      brandOpacity.setValue(0);
      brandTranslateY.setValue(BRAND_INITIAL_OFFSET_Y);
      subtitleOpacity.setValue(0);
      subtitleTranslateY.setValue(SUBTITLE_INITIAL_OFFSET_Y);

      const brandEntrance = Animated.parallel([
        Animated.timing(brandOpacity, {
          toValue: 1,
          duration: BRAND_DURATION_MS,
          easing: animationEasing.enter,
          useNativeDriver: true,
        }),
        Animated.timing(brandTranslateY, {
          toValue: 0,
          duration: BRAND_DURATION_MS,
          easing: animationEasing.enter,
          useNativeDriver: true,
        }),
      ]);

      const subtitleEntrance = Animated.parallel([
        Animated.timing(subtitleOpacity, {
          toValue: 1,
          duration: SUBTITLE_DURATION_MS,
          easing: animationEasing.enter,
          useNativeDriver: true,
        }),
        Animated.timing(subtitleTranslateY, {
          toValue: 0,
          duration: SUBTITLE_DURATION_MS,
          easing: animationEasing.enter,
          useNativeDriver: true,
        }),
      ]);

      activeAnimation.current = Animated.sequence([
        Animated.stagger(STAGGER_DELAY_MS, [brandEntrance, subtitleEntrance]),
        Animated.delay(SETTLE_HOLD_MS),
      ]);
      activeAnimation.current.start(({ finished }) => {
        if (!finished || !isMounted) {
          return;
        }
        animationDone = true;
        completeStartup();
      });
    };

    const motionSubscription = AccessibilityInfo.addEventListener(
      'reduceMotionChanged',
      enabled => {
        if (!isMounted) {
          return;
        }

        preferenceChanged = true;
        reduceMotion = enabled;
        if (enabled) {
          showImmediately();
        } else {
          playEntranceAnimation();
        }
      },
    );

    AccessibilityInfo.isReduceMotionEnabled()
      .then(enabled => {
        if (!isMounted || preferenceChanged) {
          return;
        }
        reduceMotion = enabled;
        playEntranceAnimation();
      })
      .catch(() => {
        if (!isMounted || preferenceChanged) {
          return;
        }
        playEntranceAnimation();
      });

    return () => {
      isMounted = false;
      motionSubscription.remove();
      activeAnimation.current?.stop();
    };
  }, [
    brandOpacity,
    brandTranslateY,
    dispatch,
    subtitleOpacity,
    subtitleTranslateY,
  ]);

  const brandAnimatedStyle = {
    opacity: brandOpacity,
    transform: [{ translateY: brandTranslateY }],
  };

  const subtitleAnimatedStyle = {
    opacity: subtitleOpacity,
    transform: [{ translateY: subtitleTranslateY }],
  };

  return (
    <View style={styles.screen} testID="splash-screen">
      <StatusBar barStyle="dark-content" />

      <Svg
        accessible={false}
        pointerEvents="none"
        preserveAspectRatio="none"
        style={styles.waveLayer}
        testID="splash-background-waves"
        viewBox="0 0 375 812"
        width="100%"
        height="100%"
      >
        <Path
          d="M0 0 H375 V150 C295 190 190 112 0 176 Z"
          fill={colors.background}
        />
        <Path
          d="M0 660 C118 608 242 692 375 642 V812 H0 Z"
          fill={colors.background}
        />
      </Svg>

      <AppContainer
        backgroundColor="transparent"
        paddingHorizontal="lg"
        safeArea
        scrollable={false}
        style={styles.container}
        testID="splash-safe-container"
      >
        <View style={styles.brandGroup}>
          <Animated.View
            style={brandAnimatedStyle}
            testID="splash-brand-animated"
          >
            <AppText
              accessible
              accessibilityLabel={BRAND_NAME}
              accessibilityRole="header"
              align="center"
              color="primary"
              style={styles.brandText}
              testID="splash-brand-text"
              variant="h1"
              weight="bold"
            >
              {BRAND_NAME}
            </AppText>
          </Animated.View>

          <Animated.View
            style={[styles.subtitleContainer, subtitleAnimatedStyle]}
            testID="splash-subtitle-animated"
          >
            <AppText
              accessible
              accessibilityLabel={SUBTITLE_TEXT}
              align="center"
              color="textSecondary"
              testID="splash-subtitle-text"
              variant="body"
              weight="regular"
            >
              {SUBTITLE_TEXT}
            </AppText>
          </Animated.View>
        </View>
      </AppContainer>
    </View>
  );
}

export default SplashScreen;
