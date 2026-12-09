import React from 'react';
import { View } from 'react-native';
import { ShieldCheck } from 'lucide-react-native';
import { AppCard, AppText } from '../../../../components/common';
import { FeatureCardHeader } from '../../../../components/features';
import type { AuthUserRole } from '../../../../services/api';
import { getRoleDisplayName } from '../../../../utils';
import styles from '../styles';

export interface WorkspaceSummaryCardProps {
  role?: AuthUserRole;
  hospitalName?: string | null;
}

export function WorkspaceSummaryCard({
  role,
  hospitalName,
}: WorkspaceSummaryCardProps) {
  const isSuperAdmin = role === 'super_admin';
  const roleLabel = getRoleDisplayName(role);

  return (
    <AppCard
      padding="lg"
      radius="xl"
      style={styles.cardSurface}
      testID="overview-workspace-card"
      variant="elevated"
    >
      <View style={styles.sectionBody}>
        <FeatureCardHeader
          badgeLabel={roleLabel}
          badgeVariant="info"
          icon={ShieldCheck}
          title={
            isSuperAdmin ? 'Platform Administration' : 'Hospital Administration'
          }
        />

        <AppText color="textSecondary" variant="bodySmall">
          {isSuperAdmin
            ? 'Use the left navigation menu to manage hospitals and your account profile.'
            : `${hospitalName ? `${hospitalName} — ` : ''}Personal shift check-in and roster duty cards apply to employee accounts. Use the navigation drawer to manage workforce and hospital modules.`}
        </AppText>
      </View>
    </AppCard>
  );
}

export default WorkspaceSummaryCard;
