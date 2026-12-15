import { Box, Chip, Stack, Typography } from '@mui/material';
import { PeopleOutlineRounded, VpnKeyRounded } from '@mui/icons-material';
import { AppButton } from '../../../../components/common';
import DataTable from '../../../../components/DataTable';
import EmptyState from '../../../../components/EmptyState';
import GlassCard from '../../../../components/GlassCard';
import InitialsAvatar from '../../../../components/InitialsAvatar';
import StatusBadge from '../../../../components/StatusBadge';
import { colors } from '../../../../theme/tokens';
import { accessStyles as sx } from '../style';

const ACCESS_COLUMNS = [
  { key: 'user', label: 'USER' },
  { key: 'role', label: 'ROLE' },
  { key: 'position', label: 'POSITION' },
  { key: 'modules', label: 'MODULES' },
  { key: 'permissions', label: 'PERMISSIONS' },
  { key: 'status', label: 'STATUS' },
];

export function AccessTable({ users, search, canManage, onManageUser }) {
  const renderCell = (u, column) => {
    switch (column.key) {
      case 'user':
        return (
          <Stack direction="row" spacing={1.5} alignItems="center">
            <InitialsAvatar name={u.name} size={34} />
            <Box>
              <Typography
                variant="body2"
                sx={{ fontWeight: 700, color: colors.foreground }}
              >
                {u.name}
              </Typography>
              <Typography variant="caption" sx={{ color: colors.secondaryText }}>
                {u.email}
              </Typography>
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
          <Typography variant="body2" sx={{ color: colors.foreground }}>
            {u.positionName || '—'}
          </Typography>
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
          <Typography variant="body2" sx={{ fontWeight: 500 }}>
            {u.permissions?.length
              ? `${u.permissions.length} granted`
              : 'Default only'}
          </Typography>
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
            search
              ? 'No users match your search criteria.'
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
