import {
  Box,
  Chip,
  IconButton,
  Stack,
  Tooltip,
  Typography,
} from '@mui/material';
import {
  CloseRounded,
  EditRounded,
  GroupsRounded,
  PersonRounded,
  PowerSettingsNewRounded,
  SearchRounded,
} from '@mui/icons-material';
import { AppInput, AppSelect } from '../../../../components/common';
import DataTable from '../../../../components/DataTable';
import EmptyState from '../../../../components/EmptyState';
import GlassCard from '../../../../components/GlassCard';
import InitialsAvatar from '../../../../components/InitialsAvatar';
import StatusBadge from '../../../../components/StatusBadge';
import { colors } from '../../../../theme/tokens';
import { employeeStyles as sx } from '../style';
import {
  EMPLOYEE_STATUS_FILTER_OPTIONS,
  formatEmployeeDate,
  isSelfEmployee,
} from './EmployeeConstants';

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
  tableLoading,
  search,
  statusFilter,
  roleFilter,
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
  onPageChange,
  onLimitChange,
  onOpenInvite,
  onViewDetails,
  onEditEmployee,
  onToggleStatus,
}) {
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
              <Typography
                variant="body2"
                sx={{ fontWeight: 700, color: colors.foreground, ...sx.nowrapText }}
              >
                {fullName}
              </Typography>
              <Typography
                variant="caption"
                color="text.secondary"
                sx={{ display: 'block', ...sx.nowrapText }}
              >
                {emp.email}
              </Typography>
            </Box>
          </Stack>
        );
      case 'employeeId':
        return (
          <Typography variant="body2" sx={sx.monoIdText}>
            {emp.employeeId || '—'}
          </Typography>
        );
      case 'position':
        return (
          <Typography variant="body2" sx={sx.nowrapText}>
            {emp.positionId?.name || '—'}
          </Typography>
        );
      case 'gender':
        return (
          <Typography variant="body2" sx={sx.genderText}>
            {emp.gender || '—'}
          </Typography>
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
          <Typography variant="body2" sx={sx.nowrapText}>
            {formatEmployeeDate(emp.dateOfJoining)}
          </Typography>
        );
      case 'lwd':
        return (
          <Typography
            variant="body2"
            color={emp.lastWorkingDay ? 'text.primary' : 'text.secondary'}
            sx={sx.nowrapText}
          >
            {emp.lastWorkingDay
              ? formatEmployeeDate(emp.lastWorkingDay)
              : 'Not Set'}
          </Typography>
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
          <IconButton
            size="small"
            onClick={(e) => {
              e.stopPropagation();
              onViewDetails(emp);
            }}
          >
            <PersonRounded fontSize="small" />
          </IconButton>
        </Tooltip>
        {hasUpdate && isActive && !isSelf && (
          <Tooltip title="Edit Employee">
            <IconButton
              size="small"
              onClick={(e) => {
                e.stopPropagation();
                onEditEmployee(emp);
              }}
            >
              <EditRounded fontSize="small" />
            </IconButton>
          </Tooltip>
        )}
        {hasDeactivate && !isSelf && (
          <Tooltip
            title={isActive ? 'Deactivate Employee' : 'Activate Employee'}
          >
            <IconButton
              size="small"
              color={isActive ? 'error' : 'success'}
              onClick={(e) => {
                e.stopPropagation();
                onToggleStatus(emp);
              }}
            >
              <PowerSettingsNewRounded fontSize="small" />
            </IconButton>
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
        <AppInput
          placeholder="Search employees..."
          value={search}
          onChange={(e) => onSearchChange(e.target.value)}
          size="small"
          sx={sx.searchInput}
          startIcon={<SearchRounded fontSize="small" />}
          endIcon={
            search ? (
              <IconButton size="small" onClick={onClearSearch}>
                <CloseRounded fontSize="small" />
              </IconButton>
            ) : null
          }
        />

        <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1.5}>
          <AppSelect
            size="small"
            value={statusFilter}
            onChange={(e) => onStatusFilterChange(e.target.value)}
            sx={sx.statusSelect}
            options={EMPLOYEE_STATUS_FILTER_OPTIONS}
          />
        </Stack>
      </Stack>

      {employees.length === 0 ? (
        <GlassCard sx={{ p: { xs: 3, sm: 4 } }}>
          <EmptyState
            title="No employees found"
            description={
              search || statusFilter || roleFilter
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
