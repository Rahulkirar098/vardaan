import { useCallback, useEffect, useState } from 'react';
import { Box, IconButton, Stack, Typography } from '@mui/material';
import { CloseRounded, SearchRounded } from '@mui/icons-material';
import {
  AppInput,
  MainContentLoader,
  PageHeader,
} from '../../../components/common';
import ErrorState from '../../../components/ErrorState';
import { useAppSelector } from '../../../redux';
import { listWorkforceUsers, normalizeApiError } from '../../../services/api';
import { useSnackbar } from '../../../theme/SnackbarProvider';
import { hasPermission, PERMISSIONS } from '../../../utils/permissions';
import AppLayout from '../../../wrapper/AppLayout';
import { AccessKpis, AccessTable } from './components';
import { ManageAccessModal } from './modal';
import { accessStyles as sx } from './style';

const AccessManagementPage = () => {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [selectedUser, setSelectedUser] = useState(null);
  const { showSnackbar: showSnack } = useSnackbar();

  const currentUser = useAppSelector((state) => state.auth.user);
  const canManage = hasPermission(
    PERMISSIONS.ACCESS_MANAGE,
    currentUser?.role,
    currentUser?.permissions,
  );

  const loadUsers = useCallback(async () => {
    try {
      setLoading(true);
      setError('');
      const res = await listWorkforceUsers();
      setUsers(res?.data || []);
    } catch (err) {
      setError(
        normalizeApiError(err).message || 'Failed to load workforce access list.',
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadUsers();
  }, [loadUsers]);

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
    return (
      <AppLayout>
        <ErrorState message={error} onRetry={loadUsers} />
      </AppLayout>
    );
  }

  if (loading) {
    return (
      <AppLayout>
        <MainContentLoader />
      </AppLayout>
    );
  }

  return (
    <AppLayout>
      <PageHeader
        title="Access Management"
        description="Configure module access and system permissions for hospital workforce."
      />

      <AccessKpis stats={stats} />

      <Stack
        direction={{ xs: 'column', md: 'row' }}
        spacing={2}
        alignItems={{ xs: 'stretch', md: 'center' }}
        justifyContent="space-between"
      >
        <Box>
          <Typography variant="h6" sx={sx.sectionHeading}>
            Workforce Permissions
          </Typography>
          <Typography variant="body2" sx={sx.sectionSubheading}>
            Manage module visibility and capability grants per staff account.
          </Typography>
        </Box>

        <AppInput
          placeholder="Search by name, email, or position..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          size="small"
          sx={sx.searchInput}
          startIcon={<SearchRounded fontSize="small" />}
          endIcon={
            search ? (
              <IconButton size="small" onClick={() => setSearch('')}>
                <CloseRounded fontSize="small" />
              </IconButton>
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
    </AppLayout>
  );
};

export default AccessManagementPage;
