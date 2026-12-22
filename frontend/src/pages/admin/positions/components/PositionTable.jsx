import {
  Box,
  Chip,
  IconButton,
  Stack,
  Tooltip,
  Typography,
} from '@mui/material';
import {
  BusinessCenterRounded,
  EditRounded,
  PowerSettingsNewRounded,
} from '@mui/icons-material';
import { DataTable } from '../../../../components/common';
import { EmptyState } from '../../../../components/common';
import { GlassCard } from '../../../../components/common';
import { StatusBadge } from '../../../../components/common';
import { colors, uiStyles } from '../../../../theme/tokens';
import { formatScheduleSummary, positionStyles as sx } from '../style';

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
          <Typography variant="caption" sx={sx.rosterScheduleHint}>
            Roster Assignments
          </Typography>
        );
      }
      return (
        <Typography variant="caption" sx={sx.scheduleSummaryText}>
          {formatScheduleSummary(pos.workSchedule)}
        </Typography>
      );
    }
    if (column.key === 'defaultModules') {
      const mods = pos.defaultModules || [];
      if (mods.length === 0) {
        return (
          <Typography variant="caption" color="text.secondary">
            None
          </Typography>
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
      <Typography variant="body2" sx={{ fontWeight: 700, color: colors.foreground }}>
        {pos[column.key]}
      </Typography>
    );
  };

  const renderActions = (pos) => {
    if (!canUpdate) return null;
    return (
      <Box sx={sx.actionsRow}>
        <Tooltip title="Edit Position">
          <IconButton
            size="small"
            onClick={(e) => {
              e.stopPropagation();
              onEdit(pos);
            }}
          >
            <EditRounded fontSize="small" />
          </IconButton>
        </Tooltip>
        <Tooltip
          title={
            pos.status === 'active'
              ? 'Deactivate Position'
              : 'Activate Position'
          }
        >
          <IconButton
            size="small"
            color={pos.status === 'active' ? 'error' : 'success'}
            onClick={(e) => {
              e.stopPropagation();
              onToggleStatus(pos);
            }}
          >
            <PowerSettingsNewRounded fontSize="small" />
          </IconButton>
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
          <Typography variant="h6" sx={uiStyles.sectionHeading}>
            Hospital Positions
          </Typography>
          <Typography variant="body2" sx={uiStyles.sectionSubheading}>
            Configured designations, default module access, and work schedule rules.
          </Typography>
        </Box>
        <Typography variant="body2" sx={{ fontWeight: 600, color: colors.secondaryText }}>
          {`${positions.length} total`}
        </Typography>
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
