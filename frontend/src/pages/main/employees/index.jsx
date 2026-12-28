import { useCallback, useEffect, useRef, useState } from 'react';
import { Box, Stack } from '@mui/material';
import { AddRounded, EmailRounded, GroupsRounded, RefreshRounded } from '@mui/icons-material';

import { useAppSelector } from '../../../redux';
import {
  cancelInvitation,
  getEmployeeStats,
  getPositions,
  listEmployees,
  listInvitations,
  normalizeApiError,
  resendInvitation,
  updateEmployeeStatus,
} from '../../../services/api';
import { useSnackbar } from '../../../theme/useSnackbar';
import { useFocusRefetch } from '../../../utils';
import { hasPermission, PERMISSIONS } from '../../../utils/permissions';
import {
  EmployeeKpis,
  EmployeesTab,
  getEffectiveInvitationStatus,
  InvitationsTab,
} from './components';
import {
  CancelInvitationDialog,
  EmployeeDetailsModal,
  EmployeeStatusConfirmDialog,
  EditEmployeeModal,
  InviteEmployeeModal,
  ResendInvitationDialog,
} from './modal';
import { employeeStyles as sx } from './styles';
import {
  AppButton,
  AppTab,
  AppTabs,
  ErrorState,
  MainContentLoader,
  PageHeader,
} from '../../../components/common';

const DEFAULT_STATS = {
  total: 0,
  active: 0,
  inactive: 0,
  pendingInvitations: 0,
};

const EmployeesPage = () => {
  const [employees, setEmployees] = useState([]);
  const [rawInvitations, setRawInvitations] = useState([]);
  const [invitationStatusFilter, setInvitationStatusFilter] =
    useState('pending');
  const [invitationSearch, setInvitationSearch] = useState('');
  const [positions, setPositions] = useState([]);
  const [stats, setStats] = useState(DEFAULT_STATS);
  const [initialLoading, setInitialLoading] = useState(true);
  const [tableLoading, setTableLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState('');
  const hasLoadedRef = useRef(false);
  const [tabIndex, setTabIndex] = useState(0);

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [positionFilter, setPositionFilter] = useState('');

  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(100);
  const [totalEmployees, setTotalEmployees] = useState(0);

  const [inviteOpen, setInviteOpen] = useState(false);
  const [editEmployee, setEditEmployee] = useState(null);
  const [detailsEmployee, setDetailsEmployee] = useState(null);
  const [deactivateTarget, setDeactivateTarget] = useState(null);
  const [deactivating, setDeactivating] = useState(false);

  const [resendTarget, setResendTarget] = useState(null);
  const [resending, setResending] = useState(false);
  const [cancelTarget, setCancelTarget] = useState(null);
  const [cancelling, setCancelling] = useState(false);

  const { showSnackbar: showSnack } = useSnackbar();
  const currentUser = useAppSelector((state) => state.auth.user);

  const hasCreate = hasPermission(
    PERMISSIONS.EMPLOYEE_CREATE,
    currentUser?.role,
    currentUser?.permissions,
  );
  const hasUpdate = hasPermission(
    PERMISSIONS.EMPLOYEE_UPDATE,
    currentUser?.role,
    currentUser?.permissions,
  );
  const hasDeactivate = hasPermission(
    PERMISSIONS.EMPLOYEE_DELETE,
    currentUser?.role,
    currentUser?.permissions,
  );

  const loadMetadata = useCallback(async () => {
    try {
      const [invRes, statRes, posRes] = await Promise.all([
        listInvitations().catch(() => ({ data: [] })),
        getEmployeeStats().catch(() => ({ data: DEFAULT_STATS })),
        getPositions({ status: 'active' }).catch(() => ({ data: [] })),
      ]);

      setRawInvitations(invRes?.data || []);
      setStats(statRes?.data || DEFAULT_STATS);
      setPositions(posRes?.data || []);
    } catch {
      // non-blocking metadata load
    }
  }, []);

  const didMountQueryRef = useRef(false);
  const latestQueryRef = useRef({
    page,
    limit,
    search,
    statusFilter,
    positionFilter,
  });

  useEffect(() => {
    latestQueryRef.current = {
      page,
      limit,
      search,
      statusFilter,
      positionFilter,
    };
  }, [page, limit, search, statusFilter, positionFilter]);

  const loadEmployees = useCallback(async (isRefresh = false, queryOverride) => {
    const q = queryOverride || latestQueryRef.current;
    try {
      if (!isRefresh && hasLoadedRef.current) {
        setTableLoading(true);
      }
      setError('');
      const empRes = await listEmployees({
        page: q.page,
        limit: q.limit,
        search: q.search || undefined,
        status: q.statusFilter || undefined,
        positionId: q.positionFilter || undefined,
      });

      const empData = empRes?.data;
      const fetchedEmployees = empData?.employees || empData?.data || [];
      const total =
        empData?.pagination?.total ?? empData?.total ?? fetchedEmployees.length;
      const totalPages =
        empData?.pagination?.totalPages ?? Math.ceil(total / q.limit) ?? 1;

      if (q.page > totalPages && totalPages > 0) {
        setPage(totalPages);
        return;
      }

      setEmployees(fetchedEmployees);
      setTotalEmployees(total);
      hasLoadedRef.current = true;
    } catch (err) {
      setError(normalizeApiError(err).message || 'Failed to load employees.');
    } finally {
      setTableLoading(false);
      setInitialLoading(false);
    }
  }, []);

  const refreshAll = useCallback(
    async (isRefresh = false) => {
      if (isRefresh) {
        setRefreshing(true);
      }
      try {
        await Promise.all([loadEmployees(isRefresh), loadMetadata()]);
      } finally {
        setRefreshing(false);
      }
    },
    [loadEmployees, loadMetadata],
  );

  const refetchEmployees = useCallback(() => {
    loadMetadata();
    loadEmployees(true);
  }, [loadEmployees, loadMetadata]);

  useFocusRefetch(refetchEmployees);

  useEffect(() => {
    if (!didMountQueryRef.current) {
      didMountQueryRef.current = true;
      return undefined;
    }
    const q = { page, limit, search, statusFilter, positionFilter };
    const t = setTimeout(() => {
      loadEmployees(false, q);
    }, search ? 350 : 0);
    return () => clearTimeout(t);
  }, [loadEmployees, page, limit, search, statusFilter, positionFilter]);

  const handleDeactivateConfirm = async () => {
    if (!deactivateTarget) return;
    const isActive = deactivateTarget.employmentStatus === 'ACTIVE';
    const newStatus = isActive ? 'INACTIVE' : 'ACTIVE';
    try {
      setDeactivating(true);
      await updateEmployeeStatus(
        deactivateTarget._id,
        newStatus,
      );
      showSnack(
        `Employee ${isActive ? 'deactivated' : 'activated'} successfully.`,
      );
      setDeactivateTarget(null);
      refreshAll();
    } catch (err) {
      showSnack(
        normalizeApiError(err).message || 'Failed to update employee status.',
        'error',
      );
    } finally {
      setDeactivating(false);
    }
  };

  const filteredInvitations = rawInvitations.filter((inv) => {
    const effStatus = getEffectiveInvitationStatus(inv);
    let statusOk = true;
    if (invitationStatusFilter === 'pending') statusOk = effStatus === 'pending';
    else if (invitationStatusFilter === 'expired') statusOk = effStatus === 'expired';
    else if (invitationStatusFilter === 'cancelled') {
      statusOk = effStatus === 'cancelled';
    }
    if (!statusOk) return false;

    const invQuery = invitationSearch.trim().toLowerCase();
    if (!invQuery) return true;
    const fullName = `${inv.firstName || ''} ${inv.lastName || ''}`.toLowerCase();
    const email = String(inv.email || '').toLowerCase();
    const pos = String(inv.positionId?.name || '').toLowerCase();
    return (
      fullName.includes(invQuery) ||
      email.includes(invQuery) ||
      pos.includes(invQuery)
    );
  });

  const pendingInvitationsCount = rawInvitations.filter(
    (inv) => getEffectiveInvitationStatus(inv) === 'pending',
  ).length;

  const handleResendConfirm = async () => {
    if (!resendTarget) return;
    try {
      setResending(true);
      await resendInvitation(resendTarget._id);
      showSnack('Invitation resent successfully.');
      setResendTarget(null);
      refreshAll();
    } catch (err) {
      showSnack(
        normalizeApiError(err).message || 'Failed to resend invitation.',
        'error',
      );
    } finally {
      setResending(false);
    }
  };

  const handleCancelConfirm = async () => {
    if (!cancelTarget) return;
    try {
      setCancelling(true);
      await cancelInvitation(cancelTarget._id);
      showSnack('Invitation cancelled successfully.');
      setCancelTarget(null);
      refreshAll();
    } catch (err) {
      showSnack(
        normalizeApiError(err).message || 'Failed to cancel invitation.',
        'error',
      );
    } finally {
      setCancelling(false);
    }
  };

  if (error) {
    return <ErrorState message={error} onRetry={refreshAll} />;
  }

  if (initialLoading) {
    return <MainContentLoader />;
  }

  return (
    <>
      <PageHeader
        title="Employees"
        description="Manage your hospital's employee roster."
        actions={
          <Stack direction="row" spacing={1.5} sx={{ alignItems: 'center' }}>
            <AppButton
              variant="outlined"
              size="small"
              startIcon={<RefreshRounded />}
              onClick={() => refreshAll(true)}
              loading={refreshing}
            >
              Refresh
            </AppButton>
            {hasCreate && (
              <AppButton
                variant="primary"
                startIcon={<AddRounded />}
                onClick={() => setInviteOpen(true)}
              >
                Invite Employee
              </AppButton>
            )}
          </Stack>
        }
      />

      <EmployeeKpis
        stats={stats}
        pendingInvitationsCount={pendingInvitationsCount}
      />

      <Box>
        <Box sx={sx.tabsContainer}>
          <AppTabs
            value={tabIndex}
            onChange={(_, v) => setTabIndex(v)}
            sx={sx.tabs}
          >
            <AppTab
              label={`Employees (${totalEmployees || stats.total || employees.length})`}
              icon={<GroupsRounded fontSize="small" />}
              iconPosition="start"
            />
            <AppTab
              label={`Pending Invitations (${pendingInvitationsCount})`}
              icon={<EmailRounded fontSize="small" />}
              iconPosition="start"
            />
          </AppTabs>
        </Box>

        {tabIndex === 0 && (
          <EmployeesTab
            employees={employees}
            positions={positions}
            tableLoading={tableLoading}
            search={search}
            statusFilter={statusFilter}
            positionFilter={positionFilter}
            page={page}
            limit={limit}
            totalEmployees={totalEmployees}
            currentUser={currentUser}
            hasCreate={hasCreate}
            hasUpdate={hasUpdate}
            hasDeactivate={hasDeactivate}
            onSearchChange={(nextSearch) => {
              setSearch(nextSearch);
              setPage(1);
            }}
            onClearSearch={() => {
              setSearch('');
              setPage(1);
            }}
            onStatusFilterChange={(nextStatus) => {
              setStatusFilter(nextStatus);
              setPage(1);
            }}
            onPositionFilterChange={(nextPosition) => {
              setPositionFilter(nextPosition);
              setPage(1);
            }}
            onClearFilters={() => {
              setSearch('');
              setStatusFilter('');
              setPositionFilter('');
              setPage(1);
            }}
            onPageChange={(newPage) => setPage(newPage)}
            onLimitChange={(newLimit) => {
              setLimit(newLimit);
              setPage(1);
            }}
            onOpenInvite={() => setInviteOpen(true)}
            onViewDetails={(emp) => setDetailsEmployee(emp)}
            onEditEmployee={(emp) => setEditEmployee(emp)}
            onToggleStatus={(emp) => setDeactivateTarget(emp)}
          />
        )}

        {tabIndex === 1 && (
          <InvitationsTab
            invitations={filteredInvitations}
            invitationStatusFilter={invitationStatusFilter}
            search={invitationSearch}
            tableLoading={tableLoading}
            hasCreate={hasCreate}
            resendTarget={resendTarget}
            resending={resending}
            cancelTarget={cancelTarget}
            cancelling={cancelling}
            onSearchChange={setInvitationSearch}
            onInvitationStatusFilterChange={setInvitationStatusFilter}
            onOpenInvite={() => setInviteOpen(true)}
            onResend={(inv) => setResendTarget(inv)}
            onCancel={(inv) => setCancelTarget(inv)}
          />
        )}
      </Box>

      <InviteEmployeeModal
        open={inviteOpen}
        onClose={() => setInviteOpen(false)}
        onSuccess={(msg) => {
          showSnack(msg);
          refreshAll();
        }}
        positions={positions}
      />

      <EditEmployeeModal
        open={Boolean(editEmployee)}
        employee={editEmployee}
        onClose={() => setEditEmployee(null)}
        onSuccess={(msg) => {
          showSnack(msg);
          refreshAll();
          setEditEmployee(null);
        }}
        positions={positions}
        currentUser={currentUser}
      />

      <EmployeeDetailsModal
        open={Boolean(detailsEmployee)}
        employee={detailsEmployee}
        onClose={() => setDetailsEmployee(null)}
      />

      <EmployeeStatusConfirmDialog
        target={deactivateTarget}
        loading={deactivating}
        onConfirm={handleDeactivateConfirm}
        onCancel={() => setDeactivateTarget(null)}
      />

      <ResendInvitationDialog
        target={resendTarget}
        loading={resending}
        onConfirm={handleResendConfirm}
        onCancel={() => setResendTarget(null)}
      />

      <CancelInvitationDialog
        target={cancelTarget}
        loading={cancelling}
        onConfirm={handleCancelConfirm}
        onCancel={() => setCancelTarget(null)}
      />
    </>
  );
};

export default EmployeesPage;
