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
  AppButton,
  AppIconButton,
  AppSearchInput,
  AppSelect,
  AppText,
  DataTable,
  EmptyState,
  GlassCard,
  StatusBadge,
} from '../../../../components/common';

const POSITION_STATUS_OPTIONS = [
  { value: '', label: 'All Statuses' },
  { value: 'active', label: 'Active' },
  { value: 'inactive', label: 'Inactive' },
];

const POSITION_ROSTER_OPTIONS = [
  { value: '', label: 'All Schedule Models' },
  { value: 'eligible', label: 'Roster Eligible' },
  { value: 'fixed', label: 'Fixed Schedule' },
];

const POSITION_COLUMNS = [
  { key: 'name', label: 'Position Name', sortable: true },
  { key: 'defaultModules', label: 'Default Modules' },
  { key: 'rosterEligible', label: 'Roster Eligible' },
  { key: 'workSchedule', label: 'Work Schedule' },
  { key: 'status', label: 'Status' },
];

export function PositionTable({
  positions,
  totalCount = positions.length,
  search = '',
  statusFilter = '',
  rosterFilter = '',
  onSearchChange,
  onStatusFilterChange,
  onRosterFilterChange,
  onClearFilters,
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

  const hasFilters = Boolean(search.trim() || statusFilter || rosterFilter);

  if (totalCount === 0 && !hasFilters) {
    return (
      <GlassCard sx={{ p: { xs: 3, sm: 4 } }}>
        <EmptyState
          title="No Positions Found"
          description="Start by adding your first hospital position."
          icon={BusinessCenterRounded}
          actionLabel={canCreate ? 'Add Position' : undefined}
          onAction={canCreate ? onAdd : undefined}
        />
      </GlassCard>
    );
  }

  const toolbarNode = (
    <Stack
      direction={{ xs: 'column', sm: 'row' }}
      spacing={1.25}
      alignItems={{ xs: 'stretch', sm: 'center' }}
      justifyContent="space-between"
    >
      {onSearchChange ? (
        <AppSearchInput
          size="small"
          placeholder="Search positions by name..."
          value={search}
          onChange={(e) => onSearchChange(e.target.value)}
          sx={{ flex: 1 }}
        />
      ) : null}
      <Stack direction="row" spacing={1.25} alignItems="center" flexWrap="wrap" useFlexGap>
        {onStatusFilterChange ? (
          <AppSelect
            size="small"
            value={statusFilter}
            options={POSITION_STATUS_OPTIONS}
            onChange={(e) => onStatusFilterChange(e.target.value)}
            sx={{ width: { xs: '48%', sm: 135 } }}
          />
        ) : null}
        {onRosterFilterChange ? (
          <AppSelect
            size="small"
            value={rosterFilter}
            options={POSITION_ROSTER_OPTIONS}
            onChange={(e) => onRosterFilterChange(e.target.value)}
            sx={{ width: { xs: '48%', sm: 175 } }}
          />
        ) : null}
        {hasFilters && onClearFilters ? (
          <AppButton variant="outlined" size="small" onClick={onClearFilters}>
            Clear
          </AppButton>
        ) : null}
        <AppText variant="body2" sx={{ fontWeight: 600, color: colors.secondaryText }}>
          {`${positions.length} of ${totalCount}`}
        </AppText>
      </Stack>
    </Stack>
  );

  return (
    <Box>
      <Box sx={{ mb: 2 }}>
        <AppText variant="h6" sx={uiStyles.sectionHeading}>
          Hospital Positions
        </AppText>
        <AppText variant="body2" sx={uiStyles.sectionSubheading}>
          Configured designations, default module access, and work schedule rules.
        </AppText>
      </Box>

      <DataTable
        columns={POSITION_COLUMNS}
        rows={positions}
        getRowKey={(pos) => pos._id}
        renderCell={renderCell}
        renderActions={renderActions}
        toolbar={toolbarNode}
        emptyIcon={BusinessCenterRounded}
        emptyTitle="No Matching Positions"
        emptyDescription="No positions match your search or filter criteria."
        emptyActionLabel="Clear Filters"
        onEmptyAction={onClearFilters}
      />
    </Box>
  );
}
