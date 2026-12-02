import React from 'react';
import { AccessibilityInfo, Animated, StatusBar, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Svg, { Defs, LinearGradient, Rect, Stop } from 'react-native-svg';
import { routes } from '../../../navigation/routes';
import { resetNavigation } from '../../../navigation/navigationRef';
import { animationDelay, animations, colors } from '../../../theme';
import styles from './styles';

const BRAND_NAME = 'VARDAAN';

type LetterAnimation = {
  opacity: Animated.Value;
  scale: Animated.Value;
};

function SplashScreen() {
  const letters = React.useRef<LetterAnimation[]>([]);
  if (letters.current.length === 0) {
    letters.current = BRAND_NAME.split('').map(() => ({
      opacity: new Animated.Value(0),
      scale: new Animated.Value(0.75),
    }));
  }

  const taglineOpacity = React.useRef(new Animated.Value(0)).current;
  const taglineTranslateY = React.useRef(new Animated.Value(8)).current;
  const activeAnimation = React.useRef<Animated.CompositeAnimation | null>(null);
  const hasNavigatedRef = React.useRef(false);

  React.useEffect(() => {
    let isMounted = true;
    let preferenceChanged = false;
    let reduceMotion = false;

    const targetRoute = __DEV__
      ? routes.development.appComponents
      : routes.authentication.login;

    const navigateAfterSplash = () => {
      if (!isMounted || hasNavigatedRef.current) return;

      if (resetNavigation(targetRoute)) {
        hasNavigatedRef.current = true;
      }
    };

    const showImmediately = () => {
      activeAnimation.current?.stop();
      letters.current.forEach(({ opacity, scale }) => {
        opacity.setValue(1);
        scale.setValue(1);
      });
      taglineOpacity.setValue(1);
      taglineTranslateY.setValue(0);
      navigateAfterSplash();
    };

    const playAnimations = () => {
      if (!isMounted || hasNavigatedRef.current) return;
      if (reduceMotion) {
        showImmediately();
        return;
      }

      activeAnimation.current?.stop();
      letters.current.forEach(({ opacity, scale }) => {
        opacity.setValue(0);
        scale.setValue(0.75);
      });
      taglineOpacity.setValue(0);
      taglineTranslateY.setValue(8);

      const letterAnimations = Animated.stagger(
        animationDelay.letterStagger,
        letters.current.map(({ opacity, scale }) =>
          Animated.parallel([
            Animated.timing(opacity, {
              toValue: 1,
              ...animations.brandLetter,
              useNativeDriver: true,
            }),
            Animated.timing(scale, {
              toValue: 1,
              ...animations.brandLetter,
              useNativeDriver: true,
            }),
          ]),
        ),
      );

      const taglineAnimation = Animated.parallel([
        Animated.timing(taglineOpacity, {
          toValue: 1,
          ...animations.taglineReveal,
          useNativeDriver: true,
        }),
        Animated.timing(taglineTranslateY, {
          toValue: 0,
          ...animations.taglineReveal,
          useNativeDriver: true,
        }),
      ]);

      activeAnimation.current = Animated.sequence([
        Animated.delay(animationDelay.splashStart),
        letterAnimations,
        taglineAnimation,
      ]);
      activeAnimation.current.start(({ finished }) => {
        if (!finished || !isMounted) return;
        navigateAfterSplash();
      });
    };

    const motionSubscription = AccessibilityInfo.addEventListener(
      'reduceMotionChanged',
      enabled => {
        if (!isMounted) return;

        preferenceChanged = true;
        reduceMotion = enabled;
        if (enabled) {
          showImmediately();
        } else {
          playAnimations();
        }
      },
    );

    AccessibilityInfo.isReduceMotionEnabled()
      .then(enabled => {
        if (!isMounted || preferenceChanged) return;
        reduceMotion = enabled;
        playAnimations();
      })
      .catch(() => {
        if (!isMounted || preferenceChanged) return;
        playAnimations();
      });

    return () => {
      isMounted = false;
      motionSubscription.remove();
      activeAnimation.current?.stop();
    };
  }, [taglineOpacity, taglineTranslateY]);

  return (
    <View style={styles.screen}>
      <StatusBar barStyle="dark-content" />
      <Svg
        accessible={false}
        pointerEvents="none"
        style={styles.gradient}
        width="100%"
        height="100%"
      >
        <Defs>
          <LinearGradient
            id="vardaanSplashGradient"
            x1="0%"
            y1="0%"
            x2="0%"
            y2="100%"
          >
            <Stop offset="0%" stopColor={colors.gradientTop} />
            <Stop offset="35%" stopColor={colors.primaryBright} />
            <Stop offset="68%" stopColor={colors.primary} />
            <Stop offset="100%" stopColor={colors.gradientBottom} />
          </LinearGradient>
        </Defs>
        <Rect width="100%" height="100%" fill="url(#vardaanSplashGradient)" />
      </Svg>
      <SafeAreaView style={styles.safeArea}>
        <View style={styles.container}>
          <View
            accessible
            accessibilityRole="header"
            accessibilityLabel={BRAND_NAME}
            style={styles.brandName}
          >
            {BRAND_NAME.split('').map((letter, index) => {
              const animation = letters.current[index];

              return (
                <Animated.Text
                  key={`${letter}-${index}`}
                  accessible={false}
                  style={[
                    styles.brandLetter,
                    {
                      opacity: animation.opacity,
                      transform: [{ scale: animation.scale }],
                    },
                  ]}
                >
                  {letter}
                </Animated.Text>
              );
            })}
          </View>
          <Animated.Text
            style={[
              styles.tagline,
              {
                opacity: taglineOpacity,
                transform: [{ translateY: taglineTranslateY }],
              },
            ]}
          >
            Healthcare Workforce Management
          </Animated.Text>
        </View>
      </SafeAreaView>
    </View>
  );
}

export default SplashScreen;
