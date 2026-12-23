import { Box, Chip, Stack } from '@mui/material';
import { PeopleOutlineRounded, VpnKeyRounded } from '@mui/icons-material';

import { colors } from '../../../../theme/tokens';
import { accessStyles as sx } from '../styles';
import {
  AppButton,
  AppText,
  DataTable,
  EmptyState,
  GlassCard,
  InitialsAvatar,
  StatusBadge,
} from '../../../../components/common';

const ACCESS_COLUMNS = [
  { key: 'user', label: 'USER' },
  { key: 'role', label: 'ROLE' },
  { key: 'position', label: 'POSITION' },
  { key: 'modules', label: 'MODULES' },
  { key: 'permissions', label: 'PERMISSIONS' },
  { key: 'status', label: 'STATUS' },
];

export function AccessTable({
  users,
  search,
  hasFilters = Boolean(search),
  canManage,
  onManageUser,
}) {
  const renderCell = (u, column) => {
    switch (column.key) {
      case 'user':
        return (
          <Stack direction="row" spacing={1.5} alignItems="center">
            <InitialsAvatar name={u.name} size={34} />
            <Box>
              <AppText
                variant="body2"
                sx={{ fontWeight: 700, color: colors.foreground }}
              >
                {u.name}
              </AppText>
              <AppText variant="caption" sx={{ color: colors.secondaryText }}>
                {u.email}
              </AppText>
            </Box>
          </Stack>
        );
      case 'role':
        return (
          <Chip
            label="Employee"
            size="small"
            variant="outlined"
            sx={sx.roleChip}
          />
        );
      case 'position':
        return (
          <AppText variant="body2" sx={{ color: colors.foreground }}>
            {u.positionName || '—'}
          </AppText>
        );
      case 'modules':
        return (
          <Box sx={sx.moduleTagsRow}>
            {(u.modules || ['core']).map((m) => (
              <Chip
                key={m}
                label={m.toUpperCase()}
                size="small"
                variant="outlined"
                sx={sx.moduleChip}
              />
            ))}
          </Box>
        );
      case 'permissions':
        return (
          <AppText variant="body2" sx={{ fontWeight: 500 }}>
            {u.permissions?.length
              ? `${u.permissions.length} granted`
              : 'Default only'}
          </AppText>
        );
      case 'status':
        return (
          <StatusBadge status={u.status === 'active' ? 'active' : 'inactive'} />
        );
      default:
        return null;
    }
  };

  const renderActions = (u) => {
    if (!canManage) return null;
    return (
      <Box sx={sx.actionsRow}>
        <AppButton
          size="small"
          variant="outlined"
          startIcon={<VpnKeyRounded fontSize="small" />}
          onClick={(e) => {
            e.stopPropagation();
            onManageUser(u);
          }}
        >
          Manage
        </AppButton>
      </Box>
    );
  };

  if (users.length === 0) {
    return (
      <GlassCard sx={sx.emptyCard}>
        <EmptyState
          title="No workforce users found"
          description={
            hasFilters
              ? 'No users match your search or filter criteria.'
              : 'There are currently no workforce users assigned to this hospital.'
          }
          icon={PeopleOutlineRounded}
        />
      </GlassCard>
    );
  }

  return (
    <DataTable
      columns={ACCESS_COLUMNS}
      rows={users}
      getRowKey={(u) => u.id}
      renderCell={renderCell}
      renderActions={canManage ? renderActions : undefined}
    />
  );
}
