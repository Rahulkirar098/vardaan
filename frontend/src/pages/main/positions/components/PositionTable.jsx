import {
  Box,
  Chip,
  Stack,
  Tooltip,
} from '@mui/material';
import {
  BusinessCenterRounded,
  EditRounded,
  PowerSettingsNewRounded,
} from '@mui/icons-material';

import { colors, uiStyles } from '../../../../theme/tokens';
import { formatScheduleSummary, positionStyles as sx } from '../styles';
import {
  AppIconButton,
  AppText,
  DataTable,
  EmptyState,
  GlassCard,
  StatusBadge,
} from '../../../../components/common';

const POSITION_COLUMNS = [
  { key: 'name', label: 'Position Name', sortable: true },
  { key: 'defaultModules', label: 'Default Modules' },
  { key: 'rosterEligible', label: 'Roster Eligible' },
  { key: 'workSchedule', label: 'Work Schedule' },
  { key: 'status', label: 'Status' },
];

export function PositionTable({
  positions,
  canCreate,
  canUpdate,
  onAdd,
  onEdit,
  onToggleStatus,
}) {
  const renderCell = (pos, column) => {
    if (column.key === 'status') {
      return <StatusBadge status={pos.status} />;
    }
    if (column.key === 'rosterEligible') {
      return (
        <Chip
          label={pos.rosterEligible ? 'Eligible' : 'Not Eligible'}
          size="small"
          color={pos.rosterEligible ? 'success' : 'default'}
          variant="outlined"
          sx={sx.rosterChip}
        />
      );
    }
    if (column.key === 'workSchedule') {
      if (pos.rosterEligible) {
        return (
          <AppText variant="caption" sx={sx.rosterScheduleHint}>
            Roster Assignments
          </AppText>
        );
      }
      return (
        <AppText variant="caption" sx={sx.scheduleSummaryText}>
          {formatScheduleSummary(pos.workSchedule)}
        </AppText>
      );
    }
    if (column.key === 'defaultModules') {
      const mods = pos.defaultModules || [];
      if (mods.length === 0) {
        return (
          <AppText variant="caption" color="text.secondary">
            None
          </AppText>
        );
      }
      return (
        <Box sx={sx.moduleTagsRow}>
          {mods.map((m) => (
            <Chip
              key={m}
              label={m.toUpperCase()}
              size="small"
              variant="outlined"
              color="primary"
              sx={sx.moduleChip}
            />
          ))}
        </Box>
      );
    }
    return (
      <AppText variant="body2" sx={{ fontWeight: 700, color: colors.foreground }}>
        {pos[column.key]}
      </AppText>
    );
  };

  const renderActions = (pos) => {
    if (!canUpdate) return null;
    return (
      <Box sx={sx.actionsRow}>
        <Tooltip title="Edit Position">
          <AppIconButton
            size="small"
            onClick={(e) => {
              e.stopPropagation();
              onEdit(pos);
            }}
          >
            <EditRounded fontSize="small" />
          </AppIconButton>
        </Tooltip>
        <Tooltip
          title={
            pos.status === 'active'
              ? 'Deactivate Position'
              : 'Activate Position'
          }
        >
          <AppIconButton
            size="small"
            color={pos.status === 'active' ? 'error' : 'success'}
            onClick={(e) => {
              e.stopPropagation();
              onToggleStatus(pos);
            }}
          >
            <PowerSettingsNewRounded fontSize="small" />
          </AppIconButton>
        </Tooltip>
      </Box>
    );
  };

  return positions.length === 0 ? (
    <GlassCard sx={{ p: { xs: 3, sm: 4 } }}>
      <EmptyState
        title="No Positions Found"
        description="Start by adding your first hospital position."
        icon={BusinessCenterRounded}
        actionLabel={canCreate ? 'Add Position' : undefined}
        onAction={canCreate ? onAdd : undefined}
      />
    </GlassCard>
  ) : (
    <Box>
      <Stack
        direction="row"
        justifyContent="space-between"
        alignItems="center"
        sx={{ mb: 2.5 }}
      >
        <Box>
          <AppText variant="h6" sx={uiStyles.sectionHeading}>
            Hospital Positions
          </AppText>
          <AppText variant="body2" sx={uiStyles.sectionSubheading}>
            Configured designations, default module access, and work schedule rules.
          </AppText>
        </Box>
        <AppText variant="body2" sx={{ fontWeight: 600, color: colors.secondaryText }}>
          {`${positions.length} total`}
        </AppText>
      </Stack>

      <DataTable
        columns={POSITION_COLUMNS}
        rows={positions}
        getRowKey={(pos) => pos._id}
        renderCell={renderCell}
        renderActions={renderActions}
      />
    </Box>
  );
}
