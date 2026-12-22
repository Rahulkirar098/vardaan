import { useCallback, useEffect, useState } from 'react';
import { Box, Tab, Tabs } from '@mui/material';
import { AddRounded, EmailRounded, GroupsRounded } from '@mui/icons-material';
import {
  AppButton,
  MainContentLoader,
  PageHeader,
} from '../../../components/common';
import ErrorState from '../../../components/ErrorState';
import auth from '../../../services/auth.service';
import employeeService from '../../../services/employee.service';
import positionService from '../../../services/position.service';
import { useSnackbar } from '../../../theme/SnackbarProvider';
import { hasPermission, PERMISSIONS } from '../../../utils/permissions';
import AppLayout from '../../../wrapper/AppLayout';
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
import { employeeStyles as sx } from './style';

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
  const [positions, setPositions] = useState([]);
  const [stats, setStats] = useState(DEFAULT_STATS);
  const [initialLoading, setInitialLoading] = useState(true);
  const [tableLoading, setTableLoading] = useState(false);
  const [error, setError] = useState('');
  const [tabIndex, setTabIndex] = useState(0);

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [roleFilter] = useState('');

  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(10);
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
  const [currentUser, setCurrentUser] = useState(null);

  useEffect(() => {
    auth
      .me()
      .then((res) => {
        const user = res?.data?.data;
        if (user) {
          setCurrentUser(user);
          if (user.permissions) {
            localStorage.setItem(
              'permissions',
              JSON.stringify(user.permissions),
            );
          }
          if (user.modules) {
            localStorage.setItem('modules', JSON.stringify(user.modules));
          }
        }
      })
      .catch(() => {});
  }, []);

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
        employeeService.listInvitations().catch(() => ({ data: { data: [] } })),
        employeeService.getEmployeeStats().catch(() => ({
          data: { data: DEFAULT_STATS },
        })),
        positionService
          .getPositions({ status: 'active' })
          .catch(() => ({ data: [] })),
      ]);

      setRawInvitations(invRes?.data?.data || []);
      setStats(statRes?.data?.data || DEFAULT_STATS);
      setPositions(posRes?.data || []);
    } catch {
      // non-blocking metadata load
    }
  }, []);

  const loadEmployees = useCallback(async () => {
    try {
      setTableLoading(true);
      setError('');
      const empRes = await employeeService.listEmployees({
        page,
        limit,
        search: search || undefined,
        status: statusFilter || undefined,
        role: roleFilter || undefined,
      });

      const empData = empRes?.data?.data;
      const fetchedEmployees = empData?.employees || empData?.data || [];
      const total =
        empData?.pagination?.total ?? empData?.total ?? fetchedEmployees.length;
      const totalPages =
        empData?.pagination?.totalPages ?? Math.ceil(total / limit) ?? 1;

      if (page > totalPages && totalPages > 0) {
        setPage(totalPages);
        return;
      }

      setEmployees(fetchedEmployees);
      setTotalEmployees(total);
    } catch (err) {
      setError(err?.response?.data?.message || 'Failed to load employees.');
    } finally {
      setTableLoading(false);
      setInitialLoading(false);
    }
  }, [page, limit, search, statusFilter, roleFilter]);

  const refreshAll = useCallback(() => {
    loadEmployees();
    loadMetadata();
  }, [loadEmployees, loadMetadata]);

  useEffect(() => {
    loadMetadata();
  }, [loadMetadata]);

  useEffect(() => {
    const t = setTimeout(loadEmployees, search ? 350 : 0);
    return () => clearTimeout(t);
  }, [loadEmployees, search]);

  const handleDeactivateConfirm = async () => {
    if (!deactivateTarget) return;
    const isActive = deactivateTarget.employmentStatus === 'ACTIVE';
    const newStatus = isActive ? 'INACTIVE' : 'ACTIVE';
    try {
      setDeactivating(true);
      await employeeService.updateEmployeeStatus(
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
        err?.response?.data?.message || 'Failed to update employee status.',
        'error',
      );
    } finally {
      setDeactivating(false);
    }
  };

  const filteredInvitations = rawInvitations.filter((inv) => {
    const effStatus = getEffectiveInvitationStatus(inv);
    if (invitationStatusFilter === 'pending') return effStatus === 'pending';
    if (invitationStatusFilter === 'expired') return effStatus === 'expired';
    if (invitationStatusFilter === 'cancelled') {
      return effStatus === 'cancelled';
    }
    return true;
  });

  const pendingInvitationsCount = rawInvitations.filter(
    (inv) => getEffectiveInvitationStatus(inv) === 'pending',
  ).length;

  const handleResendConfirm = async () => {
    if (!resendTarget) return;
    try {
      setResending(true);
      await employeeService.resendInvitation(resendTarget._id);
      showSnack('Invitation resent successfully.');
      setResendTarget(null);
      refreshAll();
    } catch (err) {
      showSnack(
        err?.response?.data?.message || 'Failed to resend invitation.',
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
      await employeeService.cancelInvitation(cancelTarget._id);
      showSnack('Invitation cancelled successfully.');
      setCancelTarget(null);
      refreshAll();
    } catch (err) {
      showSnack(
        err?.response?.data?.message || 'Failed to cancel invitation.',
        'error',
      );
    } finally {
      setCancelling(false);
    }
  };

  if (error) {
    return (
      <AppLayout>
        <ErrorState message={error} onRetry={refreshAll} />
      </AppLayout>
    );
  }

  if (initialLoading) {
    return (
      <AppLayout>
        <MainContentLoader />
      </AppLayout>
    );
  }

  return (
    <AppLayout>
      <PageHeader
        title="Employees"
        description="Manage your hospital's employee roster."
        actions={
          hasCreate && (
            <AppButton
              variant="primary"
              startIcon={<AddRounded />}
              onClick={() => setInviteOpen(true)}
            >
              Invite Employee
            </AppButton>
          )
        }
      />

      <EmployeeKpis
        stats={stats}
        pendingInvitationsCount={pendingInvitationsCount}
      />

      <Box>
        <Box sx={sx.tabsContainer}>
          <Tabs
            value={tabIndex}
            onChange={(_, v) => setTabIndex(v)}
            sx={sx.tabs}
          >
            <Tab
              label={`Employees (${totalEmployees || stats.total || employees.length})`}
              icon={<GroupsRounded fontSize="small" />}
              iconPosition="start"
            />
            <Tab
              label={`Pending Invitations (${pendingInvitationsCount})`}
              icon={<EmailRounded fontSize="small" />}
              iconPosition="start"
            />
          </Tabs>
        </Box>

        {tabIndex === 0 && (
          <EmployeesTab
            employees={employees}
            tableLoading={tableLoading}
            search={search}
            statusFilter={statusFilter}
            roleFilter={roleFilter}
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
            tableLoading={tableLoading}
            hasCreate={hasCreate}
            resendTarget={resendTarget}
            resending={resending}
            cancelTarget={cancelTarget}
            cancelling={cancelling}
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
    </AppLayout>
  );
};

export default EmployeesPage;
