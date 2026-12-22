import { useCallback, useRef, useState } from 'react';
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
  AppText,
  ErrorState,
  MainContentLoader,
  PageHeader,
} from '../../../components/common';

const AccessManagementPage = () => {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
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

  const filteredUsers = users.filter((u) => {
    if (!search.trim()) return true;
    const query = search.trim().toLowerCase();
    return (
      u.name.toLowerCase().includes(query) ||
      u.email.toLowerCase().includes(query) ||
      (u.positionName && u.positionName.toLowerCase().includes(query))
    );
  });

  const stats = {
    total: users.length,
    hrms: users.filter((u) => u.modules?.includes('hrms')).length,
    active: users.filter((u) => u.status === 'active').length,
  };

  if (error) {
    return <ErrorState message={error} onRetry={loadUsers} />;
  }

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

      <AccessKpis stats={stats} />

      <Stack
        direction={{ xs: 'column', md: 'row' }}
        spacing={2}
        alignItems={{ xs: 'stretch', md: 'center' }}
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
      </Stack>

      <AccessTable
        users={filteredUsers}
        search={search}
        canManage={canManage}
        onManageUser={setSelectedUser}
      />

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
