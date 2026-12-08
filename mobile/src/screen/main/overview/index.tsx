import React from 'react';
import { View } from 'react-native';
import { AppCard, AppContainer, AppText } from '../../../components/common';
import { useAppSelector } from '../../../redux';
import styles from './styles';

function OverviewScreen() {
  const user = useAppSelector(state => state.auth.user);
  const displayName = user?.name?.trim() || 'User';

  return (
    <AppContainer
      backgroundColor="background"
      contentContainerStyle={styles.scrollContent}
      edges={['left', 'right', 'bottom']}
      paddingHorizontal="lg"
      scrollable
      showsVerticalScrollIndicator={false}
      testID="overview-screen"
    >
      <View style={styles.content}>
        <AppCard padding="lg" testID="overview-welcome-card" variant="elevated">
          <View style={styles.cardContent}>
            <AppText color="textSecondary" variant="caption" weight="semibold">
              OVERVIEW
            </AppText>
            <AppText color="textPrimary" variant="h2" weight="bold">
              {`Welcome, ${displayName}`}
            </AppText>
            <AppText color="textSecondary" variant="bodySmall">
              {user?.hospitalName
                ? `${user.hospitalName}${user.positionName ? ` • ${user.positionName}` : ''}`
                : 'Your workforce summary and daily operations will appear here.'}
            </AppText>
          </View>
        </AppCard>
      </View>
    </AppContainer>
  );
}

export default OverviewScreen;
