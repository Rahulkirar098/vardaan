import React from 'react';
import { View } from 'react-native';
import { AppAvatar, AppCard, AppText } from '../../../../components/common';
import { formatDisplayDate } from '../../../../utils';
import styles from '../styles';

export interface WelcomeCardProps {
  displayName: string;
  subtitleText: string;
  date: Date;
}

export function WelcomeCard({
  displayName,
  subtitleText,
  date,
}: WelcomeCardProps) {
  return (
    <AppCard
      padding="lg"
      radius="xl"
      style={styles.cardSurface}
      testID="overview-welcome-card"
      variant="elevated"
    >
      <View style={styles.welcomeRow}>
        <View style={styles.welcomeTextGroup}>
          <AppText color="textSecondary" variant="caption" weight="semibold">
            {`OVERVIEW • ${formatDisplayDate(date)}`}
          </AppText>
          <AppText color="primaryDark" variant="h2" weight="bold">
            {`Welcome, ${displayName}`}
          </AppText>
          <AppText
            color="textSecondary"
            style={styles.welcomeSubtitle}
            variant="bodySmall"
          >
            {subtitleText}
          </AppText>
        </View>

        <AppAvatar
          backgroundColor="primaryDark"
          name={displayName}
          size="large"
          textColor="white"
        />
      </View>
    </AppCard>
  );
}

export default WelcomeCard;
