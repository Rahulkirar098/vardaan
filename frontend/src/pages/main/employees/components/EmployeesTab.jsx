import {
  Box,
  Chip,
  Stack,
  Tooltip,
} from '@mui/material';
import {
  CloseRounded,
  EditRounded,
  GroupsRounded,
  PersonRounded,
  PowerSettingsNewRounded,
} from '@mui/icons-material';

import { colors } from '../../../../theme/tokens';
import { employeeStyles as sx } from '../styles';
import {
  EMPLOYEE_STATUS_FILTER_OPTIONS,
  formatEmployeeDate,
  isSelfEmployee,
} from './EmployeeConstants';
import {
  AppButton,
  AppIconButton,
  AppSearchInput,
  AppSelect,
  AppText,
  DataTable,
  EmptyState,
  GlassCard,
  InitialsAvatar,
  StatusBadge,
} from '../../../../components/common';

const EMPLOYEE_COLUMNS = [
  { key: 'employee', label: 'EMPLOYEE', minWidth: 200 },
  { key: 'employeeId', label: 'EMPLOYEE ID', minWidth: 100 },
  { key: 'position', label: 'POSITION', minWidth: 110 },
  { key: 'gender', label: 'GENDER', minWidth: 80 },
  { key: 'role', label: 'ROLE', minWidth: 90 },
  { key: 'joined', label: 'JOINED', minWidth: 95 },
  { key: 'lwd', label: 'LAST WORKING DAY', minWidth: 110 },
  { key: 'status', label: 'STATUS', minWidth: 90 },
];

export function EmployeesTab({
  employees,
  positions = [],
  tableLoading,
  search,
  statusFilter,
  positionFilter = '',
  page,
  limit,
  totalEmployees,
  currentUser,
  hasCreate,
  hasUpdate,
  hasDeactivate,
  onSearchChange,
  onClearSearch,
  onStatusFilterChange,
  onPositionFilterChange,
  onClearFilters,
  onPageChange,
  onLimitChange,
  onOpenInvite,
  onViewDetails,
  onEditEmployee,
  onToggleStatus,
}) {
  const positionOptions = [
    { value: '', label: 'All Positions' },
    ...positions.map((pos) => ({ value: pos._id, label: pos.name })),
  ];
  const hasFilters = Boolean(search || statusFilter || positionFilter);
  const renderEmployeeCell = (emp, column) => {
    const fullName = `${emp.firstName} ${emp.lastName}`;
    const isActive = emp.employmentStatus === 'ACTIVE';
    const roleLabel = emp.userId ? 'Employee' : 'No Login';

    switch (column.key) {
      case 'employee':
        return (
          <Stack
            direction="row"
            spacing={1.5}
            alignItems="center"
            sx={sx.employeeCell}
          >
            <InitialsAvatar
              name={fullName}
              src={emp.avatarUrl || emp.avatar || emp.profileImage || null}
              size={34}
            />
            <Box sx={sx.employeeNameBlock}>
              <AppText
                variant="body2"
                sx={{ fontWeight: 700, color: colors.foreground, ...sx.nowrapText }}
              >
                {fullName}
              </AppText>
              <AppText
                variant="caption"
                color="text.secondary"
                sx={{ display: 'block', ...sx.nowrapText }}
              >
                {emp.email}
              </AppText>
            </Box>
          </Stack>
        );
      case 'employeeId':
        return (
          <AppText variant="body2" sx={sx.monoIdText}>
            {emp.employeeId || '—'}
          </AppText>
        );
      case 'position':
        return (
          <AppText variant="body2" sx={sx.nowrapText}>
            {emp.positionId?.name || '—'}
          </AppText>
        );
      case 'gender':
        return (
          <AppText variant="body2" sx={sx.genderText}>
            {emp.gender || '—'}
          </AppText>
        );
      case 'role':
        return (
          <Chip
            label={roleLabel}
            size="small"
            variant="outlined"
            sx={sx.roleChip}
          />
        );
      case 'joined':
        return (
          <AppText variant="body2" sx={sx.nowrapText}>
            {formatEmployeeDate(emp.dateOfJoining)}
          </AppText>
        );
      case 'lwd':
        return (
          <AppText
            variant="body2"
            color={emp.lastWorkingDay ? 'text.primary' : 'text.secondary'}
            sx={sx.nowrapText}
          >
            {emp.lastWorkingDay
              ? formatEmployeeDate(emp.lastWorkingDay)
              : 'Not Set'}
          </AppText>
        );
      case 'status':
        return <StatusBadge status={isActive ? 'active' : 'inactive'} />;
      default:
        return null;
    }
  };

  const renderEmployeeActions = (emp) => {
    const isActive = emp.employmentStatus === 'ACTIVE';
    const isSelf = isSelfEmployee(emp, currentUser);

    return (
      <Box sx={sx.actionsRow}>
        <Tooltip title="View Details">
          <AppIconButton
            size="small"
            onClick={(e) => {
              e.stopPropagation();
              onViewDetails(emp);
            }}
          >
            <PersonRounded fontSize="small" />
          </AppIconButton>
        </Tooltip>
        {hasUpdate && isActive && !isSelf && (
          <Tooltip title="Edit Employee">
            <AppIconButton
              size="small"
              onClick={(e) => {
                e.stopPropagation();
                onEditEmployee(emp);
              }}
            >
              <EditRounded fontSize="small" />
            </AppIconButton>
          </Tooltip>
        )}
        {hasDeactivate && !isSelf && (
          <Tooltip
            title={isActive ? 'Deactivate Employee' : 'Activate Employee'}
          >
            <AppIconButton
              size="small"
              color={isActive ? 'error' : 'success'}
              onClick={(e) => {
                e.stopPropagation();
                onToggleStatus(emp);
              }}
            >
              <PowerSettingsNewRounded fontSize="small" />
            </AppIconButton>
          </Tooltip>
        )}
      </Box>
    );
  };

  return (
    <>
      <Stack
        direction={{ xs: 'column', md: 'row' }}
        spacing={2}
        alignItems={{ xs: 'stretch', md: 'center' }}
        justifyContent="space-between"
        sx={sx.filterRow}
      >
        <AppSearchInput
          placeholder="Search employees..."
          value={search}
          onChange={(e) => onSearchChange(e.target.value)}
          size="small"
          sx={sx.searchInput}
          endIcon={
            search ? (
              <AppIconButton size="small" onClick={onClearSearch}>
                <CloseRounded fontSize="small" />
              </AppIconButton>
            ) : null
          }
        />

        <Stack
          direction="row"
          spacing={1.25}
          alignItems="center"
          flexWrap="wrap"
          useFlexGap
        >
          {onPositionFilterChange ? (
            <AppSelect
              size="small"
              value={positionFilter}
              onChange={(e) => onPositionFilterChange(e.target.value)}
              sx={{ minWidth: 165 }}
              options={positionOptions}
            />
          ) : null}
          <AppSelect
            size="small"
            value={statusFilter}
            onChange={(e) => onStatusFilterChange(e.target.value)}
            sx={sx.statusSelect}
            options={EMPLOYEE_STATUS_FILTER_OPTIONS}
          />
          {hasFilters && onClearFilters ? (
            <AppButton variant="outlined" size="small" onClick={onClearFilters}>
              Clear
            </AppButton>
          ) : null}
        </Stack>
      </Stack>

      {employees.length === 0 ? (
        <GlassCard sx={{ p: { xs: 3, sm: 4 } }}>
          <EmptyState
            title="No employees found"
            description={
              hasFilters
                ? 'No employees match your search or filter criteria.'
                : 'Start by inviting your first hospital employee.'
            }
            icon={GroupsRounded}
            actionLabel={hasCreate ? 'Invite Employee' : undefined}
            onAction={hasCreate ? onOpenInvite : undefined}
          />
        </GlassCard>
      ) : (
        <DataTable
          columns={EMPLOYEE_COLUMNS}
          rows={employees}
          getRowKey={(emp) => emp._id}
          onRowClick={onViewDetails}
          renderCell={renderEmployeeCell}
          renderActions={renderEmployeeActions}
          loading={tableLoading}
          pagination={{
            server: true,
            page,
            limit,
            pageSize: limit,
            total: totalEmployees,
            onPageChange,
            onRowsPerPageChange: onLimitChange,
          }}
        />
      )}
    </>
  );
}
