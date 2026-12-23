import { useCallback, useMemo, useRef, useState } from 'react';
import { Box, Stack } from '@mui/material';
import { CloseRounded, RefreshRounded } from '@mui/icons-material';

import { useAppSelector } from '../../../redux';
import { listWorkforceUsers, normalizeApiError } from '../../../services/api';
import { useSnackbar } from '../../../theme/useSnackbar';
import { useFocusRefetch } from '../../../utils';
import { hasPermission, PERMISSIONS } from '../../../utils/permissions';
import { AccessKpis, AccessTable } from './components';
import { ManageAccessModal } from './modal';
import { accessStyles as sx } from './styles';
import {
  AppButton,
  AppIconButton,
  AppSearchInput,
  AppSelect,
  AppText,
  ErrorState,
  MainContentLoader,
  PageHeader,
} from '../../../components/common';

const ACCESS_MODULE_OPTIONS = [
  { value: '', label: 'All Modules' },
  { value: 'hrms', label: 'HRMS Enabled' },
  { value: 'core', label: 'Core Only' },
];

const ACCESS_STATUS_OPTIONS = [
  { value: '', label: 'All Statuses' },
  { value: 'active', label: 'Active' },
  { value: 'inactive', label: 'Inactive' },
];

const AccessManagementPage = () => {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [moduleFilter, setModuleFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [selectedUser, setSelectedUser] = useState(null);
  const hasLoadedRef = useRef(false);
  const { showSnackbar: showSnack } = useSnackbar();

  const currentUser = useAppSelector((state) => state.auth.user);
  const canManage = hasPermission(
    PERMISSIONS.ACCESS_MANAGE,
    currentUser?.role,
    currentUser?.permissions,
  );

  const loadUsers = useCallback(async (isRefresh = false) => {
    try {
      if (isRefresh) {
        setRefreshing(true);
      } else if (!hasLoadedRef.current) {
        setLoading(true);
      }
      setError('');
      const res = await listWorkforceUsers();
      setUsers(res?.data || []);
      hasLoadedRef.current = true;
    } catch (err) {
      setError(
        normalizeApiError(err).message || 'Failed to load workforce access list.',
      );
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  const refetchUsers = useCallback(() => {
    loadUsers(false);
  }, [loadUsers]);

  useFocusRefetch(refetchUsers);

  const filteredUsers = useMemo(() => {
    const query = search.trim().toLowerCase();
    return users.filter((u) => {
      const matchesSearch =
        !query ||
        String(u.name || '').toLowerCase().includes(query) ||
        String(u.email || '').toLowerCase().includes(query) ||
        Boolean(u.positionName && u.positionName.toLowerCase().includes(query));

      const hasHrms = Array.isArray(u.modules) && u.modules.includes('hrms');
      const matchesModule =
        !moduleFilter || (moduleFilter === 'hrms' ? hasHrms : !hasHrms);

      const matchesStatus =
        !statusFilter ||
        String(u.status || '').toLowerCase() === statusFilter;

      return matchesSearch && matchesModule && matchesStatus;
    });
  }, [users, search, moduleFilter, statusFilter]);

  const hasFilters = Boolean(search.trim() || moduleFilter || statusFilter);

  const stats = {
    total: users.length,
    hrms: users.filter((u) => u.modules?.includes('hrms')).length,
    active: users.filter((u) => u.status === 'active').length,
  };

  if (loading) {
    return <MainContentLoader />;
  }

  return (
    <>
      <PageHeader
        title="Access Management"
        description="Configure module access and system permissions for hospital workforce."
        actions={
          <AppButton
            variant="outlined"
            size="small"
            startIcon={<RefreshRounded />}
            onClick={() => loadUsers(true)}
            loading={refreshing}
          >
            Refresh
          </AppButton>
        }
      />

      {error ? (
        <ErrorState message={error} onRetry={loadUsers} />
      ) : (
        <>
          <AccessKpis stats={stats} />

          <Stack
            direction={{ xs: 'column', lg: 'row' }}
            spacing={2}
            alignItems={{ xs: 'stretch', lg: 'center' }}
            justifyContent="space-between"
          >
            <Box>
              <AppText variant="h6" sx={sx.sectionHeading}>
                Workforce Permissions
              </AppText>
              <AppText variant="body2" sx={sx.sectionSubheading}>
                Manage module visibility and capability grants per staff account.
              </AppText>
            </Box>

            <Stack
              direction="row"
              spacing={1.25}
              alignItems="center"
              flexWrap="wrap"
              useFlexGap
            >
              <AppSearchInput
                placeholder="Search by name, email, or position..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                size="small"
                sx={sx.searchInput}
                endIcon={
                  search ? (
                    <AppIconButton size="small" onClick={() => setSearch('')}>
                      <CloseRounded fontSize="small" />
                    </AppIconButton>
                  ) : null
                }
              />
              <AppSelect
                size="small"
                value={moduleFilter}
                options={ACCESS_MODULE_OPTIONS}
                onChange={(e) => setModuleFilter(e.target.value)}
                sx={{ width: { xs: '48%', sm: 155 } }}
              />
              <AppSelect
                size="small"
                value={statusFilter}
                options={ACCESS_STATUS_OPTIONS}
                onChange={(e) => setStatusFilter(e.target.value)}
                sx={{ width: { xs: '48%', sm: 135 } }}
              />
              {hasFilters ? (
                <AppButton
                  variant="outlined"
                  size="small"
                  onClick={() => {
                    setSearch('');
                    setModuleFilter('');
                    setStatusFilter('');
                  }}
                >
                  Clear
                </AppButton>
              ) : null}
            </Stack>
          </Stack>

          <AccessTable
            users={filteredUsers}
            search={search}
            hasFilters={hasFilters}
            canManage={canManage}
            onManageUser={setSelectedUser}
          />
        </>
      )}

      <ManageAccessModal
        open={Boolean(selectedUser)}
        user={selectedUser}
        onClose={() => setSelectedUser(null)}
        onSuccess={(msg) => {
          showSnack(msg);
          loadUsers();
          setSelectedUser(null);
        }}
      />
    </>
  );
};

export default AccessManagementPage;
