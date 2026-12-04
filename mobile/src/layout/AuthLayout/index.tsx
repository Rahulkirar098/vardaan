import React, { useContext } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  StatusBar,
  View,
} from 'react-native';
import { SafeAreaInsetsContext } from 'react-native-safe-area-context';
import Svg, { Path } from 'react-native-svg';
import { ArrowLeft } from 'lucide-react-native';
import {
  AppCard,
  AppContainer,
  AppDivider,
  AppIconButton,
  AppText,
} from '../../components/common';
import { colors } from '../../theme';
import styles from './styles';
import type { AuthLayoutProps } from './types';

const DEFAULT_BRAND_TITLE = 'VARDAAN';
const DEFAULT_BRAND_SUBTITLE = 'Healthcare Workforce Management';
const DEFAULT_INSETS = { top: 0, bottom: 0, left: 0, right: 0 };

export function AuthLayout({
  title,
  subtitle,
  children,
  footer,
  headerAlign = 'left',
  showBrandHeader = true,
  showBackButton = false,
  onBackPress,
  backAccessibilityLabel = 'Go back',
  brandTitle = DEFAULT_BRAND_TITLE,
  brandSubtitle = DEFAULT_BRAND_SUBTITLE,
  testID = 'auth-layout',
  style,
  cardStyle,
  contentStyle,
}: AuthLayoutProps) {
  const insets = useContext(SafeAreaInsetsContext) ?? DEFAULT_INSETS;

  return (
    <View style={[styles.screen, style]} testID={testID}>
      <StatusBar barStyle="dark-content" />

      <Svg
        accessible={false}
        pointerEvents="none"
        preserveAspectRatio="none"
        style={styles.waveLayer}
        testID={`${testID}-waves`}
        viewBox="0 0 375 812"
        width="100%"
        height="100%"
      >
        <Path
          d="M0 0 H375 V138 C288 176 186 102 0 162 Z"
          fill={colors.background}
        />
        <Path
          d="M0 676 C120 628 244 704 375 656 V812 H0 Z"
          fill={colors.background}
        />
      </Svg>

      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        keyboardVerticalOffset={Platform.OS === 'ios' ? insets.top : 0}
        style={styles.keyboardAvoiding}
        testID={`${testID}-keyboard-avoiding`}
      >
        <AppContainer
          backgroundColor="transparent"
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
          paddingHorizontal="lg"
          safeArea
          scrollable
          showsVerticalScrollIndicator={false}
          testID={`${testID}-container`}
        >
          <View style={styles.innerWrapper}>
            {showBackButton && onBackPress ? (
              <View style={styles.topActionRow}>
                <AppIconButton
                  accessibilityLabel={backAccessibilityLabel}
                  icon={ArrowLeft}
                  onPress={onBackPress}
                  shape="circle"
                  size="small"
                  testID={`${testID}-back-button`}
                  variant="ghost"
                />
              </View>
            ) : null}

            {showBrandHeader ? (
              <View style={styles.brandHeader} testID={`${testID}-brand-header`}>
                <AppText
                  accessible
                  accessibilityRole="header"
                  align="center"
                  color="primary"
                  style={styles.brandTitle}
                  testID={`${testID}-brand-title`}
                  variant="h1"
                  weight="bold"
                >
                  {brandTitle}
                </AppText>
                <AppText
                  align="center"
                  color="textSecondary"
                  testID={`${testID}-brand-subtitle`}
                  variant="bodySmall"
                  weight="regular"
                >
                  {brandSubtitle}
                </AppText>
              </View>
            ) : null}

            <AppCard
              padding="xl"
              radius="xl"
              style={[styles.card, cardStyle]}
              testID={`${testID}-card`}
              variant="elevated"
            >
              <View style={styles.cardInner}>
                <View style={styles.cardHeader}>
                  <AppText
                    accessibilityRole="header"
                    align={headerAlign}
                    color="primary"
                    testID={`${testID}-title`}
                    variant="h2"
                    weight="bold"
                  >
                    {title}
                  </AppText>
                  {subtitle ? (
                    <AppText
                      align={headerAlign}
                      color="textSecondary"
                      testID={`${testID}-subtitle`}
                      variant="bodySmall"
                      weight="regular"
                    >
                      {subtitle}
                    </AppText>
                  ) : null}
                </View>

                <View
                  style={[styles.cardBody, contentStyle]}
                  testID={`${testID}-content`}
                >
                  {children}
                </View>

                {footer ? (
                  <View style={styles.cardFooter} testID={`${testID}-footer`}>
                    <AppDivider spacing={0} />
                    {footer}
                  </View>
                ) : null}
              </View>
            </AppCard>
          </View>
        </AppContainer>
      </KeyboardAvoidingView>
    </View>
  );
}

export type { AuthLayoutProps } from './types';
export default AuthLayout;
