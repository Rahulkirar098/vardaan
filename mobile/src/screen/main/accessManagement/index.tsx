import React from 'react';
import { RefreshControl, View } from 'react-native';
import { KeyRound, RefreshCw, ShieldCheck, Users } from 'lucide-react-native';
import {
  AppAlert,
  AppAvatar,
  AppBadge,
  AppButton,
  AppCard,
  AppContainer,
  AppEmptyState,
  AppErrorState,
  AppIcon,
  AppSearchInput,
  AppSkeleton,
  AppText,
} from '../../../components/common';
import { useAppSelector } from '../../../redux';
import {
  listWorkforceUsers,
  normalizeApiError,
  type WorkforceAccessUser,
} from '../../../services/api';
import { colors } from '../../../theme';
import { canAccessRule, PERMISSIONS, useFocusRefetch } from '../../../utils';
import { AccessKpis, type AccessStatsSummary } from './components';
import { ManageAccessModal } from './modal';
import styles from './styles';

function AccessManagementScreen() {
  const currentUser = useAppSelector(state => state.auth.user);
  const isMountedRef = React.useRef(true);

  React.useEffect(() => {
    isMountedRef.current = true;
    return () => {
      isMountedRef.current = false;
    };
  }, []);

  const canManage = React.useMemo(
    () =>
      canAccessRule(
        {
          allowedRoles: ['admin', 'employee'],
          requiredPermission: PERMISSIONS.ACCESS_MANAGE,
        },
        currentUser?.role,
        currentUser?.permissions,
        currentUser?.modules,
      ),
    [currentUser?.modules, currentUser?.permissions, currentUser?.role],
  );

  const [users, setUsers] = React.useState<WorkforceAccessUser[]>([]);
  const [loading, setLoading] = React.useState(true);
  const [refreshing, setRefreshing] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);
  const [feedback, setFeedback] = React.useState<{
    variant: 'success' | 'error';
    message: string;
  } | null>(null);
  const [search, setSearch] = React.useState('');
  const [selectedUser, setSelectedUser] =
    React.useState<WorkforceAccessUser | null>(null);

  const loadUsers = React.useCallback(async (isRefresh = false) => {
    try {
      if (isRefresh) {
        setRefreshing(true);
      } else {
        setLoading(true);
      }
      setError(null);
      const response = await listWorkforceUsers();
      if (!isMountedRef.current) {
        return;
      }
      const list = Array.isArray(response?.data) ? response.data : [];
      setUsers(list);
    } catch (err) {
      if (isMountedRef.current) {
        setError(normalizeApiError(err).message);
      }
    } finally {
      if (isMountedRef.current) {
        setLoading(false);
        setRefreshing(false);
      }
    }
  }, []);

  const focusReload = React.useCallback(() => {
    loadUsers(false);
  }, [loadUsers]);

  useFocusRefetch(focusReload);

  const filteredUsers = React.useMemo(() => {
    const query = search.trim().toLowerCase();
    if (!query) {
      return users;
    }
    return users.filter(
      u =>
        u.name.toLowerCase().includes(query) ||
        u.email.toLowerCase().includes(query) ||
        Boolean(u.positionName && u.positionName.toLowerCase().includes(query)),
    );
  }, [search, users]);

  const stats: AccessStatsSummary = React.useMemo(
    () => ({
      total: users.length,
      hrms: users.filter(u => u.modules?.includes('hrms')).length,
      active: users.filter(u => u.status === 'active').length,
    }),
    [users],
  );

  const handleModalSuccess = React.useCallback(
    (message: string) => {
      setFeedback({ variant: 'success', message });
      loadUsers(false);
    },
    [loadUsers],
  );

  return (
    <>
      <AppContainer
        backgroundColor="background"
        contentContainerStyle={styles.scrollContent}
        edges={['left', 'right', 'bottom']}
        paddingHorizontal="lg"
        refreshControl={
          <RefreshControl
            colors={[colors.primary]}
            onRefresh={() => loadUsers(true)}
            refreshing={refreshing}
            tintColor={colors.primary}
          />
        }
        scrollable
        showsVerticalScrollIndicator={false}
        testID="access-management-screen"
      >
        <View style={styles.content}>
          <AppCard
            padding="lg"
            style={styles.cardSurface}
            testID="access-header-card"
            variant="outlined"
          >
            <View style={styles.rowBetweenWrap}>
              <View style={styles.flexText}>
                <AppText variant="h2" weight="bold">
                  Access Management
                </AppText>
                <AppText variant="bodySmall" color="textSecondary">
                  Configure module access and system permissions for hospital workforce.
                </AppText>
              </View>
              <AppButton
                title="Refresh"
                variant="outline"
                size="small"
                leftIcon={
                  <AppIcon icon={RefreshCw} size="sm" color={colors.primary} />
                }
                onPress={() => loadUsers(true)}
                disabled={loading || refreshing}
                testID="access-refresh-btn"
              />
            </View>
          </AppCard>

        {feedback ? (
          <AppAlert
            variant={feedback.variant}
            message={feedback.message}
            onDismiss={() => setFeedback(null)}
          />
        ) : null}

        {loading && users.length === 0 ? (
          <View style={styles.skeletonWrap}>
            <AppSkeleton variant="rectangular" height={110} />
            <AppSkeleton variant="rectangular" height={160} />
            <AppSkeleton variant="rectangular" height={160} />
          </View>
        ) : error && users.length === 0 ? (
          <AppErrorState
            title="Unable to load workforce access"
            message={error}
            onRetry={() => loadUsers(false)}
            testID="access-error-state"
          />
        ) : (
          <>
            <AccessKpis stats={stats} />

            <AppCard style={styles.cardSurface}>
              <View style={styles.sectionBody}>
                <View style={styles.rowBetweenWrap}>
                  <View style={styles.flexText}>
                    <AppText variant="h3" weight="bold">
                      Workforce Accounts
                    </AppText>
                    <AppText variant="caption" color="textSecondary">
                      Inspect or configure module & permission grants for each account.
                    </AppText>
                  </View>
                  <AppBadge
                    label={`${filteredUsers.length} account${filteredUsers.length === 1 ? '' : 's'}`}
                    variant="neutral"
                  />
                </View>

                <AppSearchInput
                  value={search}
                  onChangeText={setSearch}
                  onClear={() => setSearch('')}
                  placeholder="Search by name, email, or position..."
                  testID="access-search-input"
                />
              </View>
            </AppCard>

            {filteredUsers.length === 0 ? (
              <AppEmptyState
                icon={
                  <AppIcon icon={Users} size="xl" color={colors.textSecondary} />
                }
                title="No matching workforce accounts"
                description={
                  search.trim()
                    ? 'No staff members match your current search filter.'
                    : 'No workforce accounts found for your hospital.'
                }
                testID="access-empty-state"
              />
            ) : (
              <View style={styles.listStack}>
                {filteredUsers.map(item => {
                  const userKey = item.id || item._id || item.email;
                  const permCount = item.permissions?.length ?? 0;
                  const modList =
                    Array.isArray(item.modules) && item.modules.length > 0
                      ? item.modules
                      : ['core'];
                  const isActive = item.status === 'active';

                  return (
                    <AppCard
                      key={userKey}
                      style={[styles.cardSurface, styles.userCard]}
                      testID={`access-user-card-${userKey}`}
                    >
                      <View style={styles.rowBetweenWrap}>
                        <View style={styles.rowStartCenter}>
                          <AppAvatar name={item.name} size="medium" />
                          <View style={styles.flexText}>
                            <AppText variant="body" weight="bold">
                              {item.name}
                            </AppText>
                            <AppText variant="caption" color="textSecondary">
                              {item.email}
                            </AppText>
                            <AppText variant="caption" color="textSecondary">
                              {item.positionName || 'Unassigned Position'}
                            </AppText>
                          </View>
                        </View>

                        <AppBadge
                          label={isActive ? 'Active' : 'Inactive'}
                          variant={isActive ? 'success' : 'neutral'}
                        />
                      </View>

                      <View style={styles.badgeRow}>
                        {modList.map(mod => (
                          <AppBadge
                            key={mod}
                            label={mod.toUpperCase()}
                            variant={mod === 'hrms' ? 'info' : 'neutral'}
                          />
                        ))}
                        <AppBadge
                          label={
                            permCount > 0
                              ? `${permCount} Explicit Permission${permCount === 1 ? '' : 's'}`
                              : 'Default Self-Service'
                          }
                          variant={permCount > 0 ? 'warning' : 'neutral'}
                        />
                      </View>

                      <View style={styles.metaRow}>
                        <View style={styles.rowStartCenter}>
                          <AppIcon
                            icon={ShieldCheck}
                            size="sm"
                            color={colors.textSecondary}
                          />
                          <AppText variant="caption" color="textSecondary">
                            Role: {item.role === 'admin' ? 'Admin' : 'Employee'}
                          </AppText>
                        </View>

                        {canManage ? (
                          <AppButton
                            title="Manage Access"
                            variant="outline"
                            size="small"
                            leftIcon={
                              <AppIcon
                                icon={KeyRound}
                                size="sm"
                                color={colors.primary}
                              />
                            }
                            onPress={() => setSelectedUser(item)}
                            testID={`manage-access-btn-${userKey}`}
                          />
                        ) : null}
                      </View>
                    </AppCard>
                  );
                })}
              </View>
            )}
          </>
        )}
        </View>
      </AppContainer>

      <ManageAccessModal
        visible={Boolean(selectedUser)}
        user={selectedUser}
        onClose={() => setSelectedUser(null)}
        onSuccess={handleModalSuccess}
      />
    </>
  );
}

export default AccessManagementScreen;
