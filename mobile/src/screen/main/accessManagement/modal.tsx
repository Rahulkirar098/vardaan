import React from 'react';
import { Pressable, View } from 'react-native';
import { CheckCircle2 } from 'lucide-react-native';
import {
  AppAlert,
  AppAvatar,
  AppBadge,
  AppButton,
  AppCheckbox,
  AppDivider,
  AppIcon,
  AppModal,
  AppText,
} from '../../../components/common';
import {
  normalizeApiError,
  updateUserAccess,
  type WorkforceAccessUser,
} from '../../../services/api';
import { colors } from '../../../theme';
import {
  MODULE_OPTIONS,
  PERMISSION_GROUPS,
  type PermissionOption,
} from './components';
import styles from './styles';

interface PermissionOptionCardProps {
  option: PermissionOption;
  isChecked: boolean;
  onToggle: (key: string) => void;
}

function PermissionOptionCard({
  option,
  isChecked,
  onToggle,
}: PermissionOptionCardProps) {
  return (
    <Pressable
      onPress={() => onToggle(option.key)}
      style={[styles.optionCard, isChecked && styles.optionCardSelected]}
      accessibilityRole="checkbox"
      accessibilityState={{ checked: isChecked }}
      testID={`permission-option-${option.key}`}
    >
      <AppCheckbox
        checked={isChecked}
        onChange={() => onToggle(option.key)}
        label={option.label}
        description={option.description}
      />
    </Pressable>
  );
}

export interface ManageAccessModalProps {
  visible: boolean;
  user: WorkforceAccessUser | null;
  onClose: () => void;
  onSuccess: (message: string) => void;
}

export function ManageAccessModal({
  visible,
  user,
  onClose,
  onSuccess,
}: ManageAccessModalProps) {
  const [selectedPermissions, setSelectedPermissions] = React.useState<string[]>(
    [],
  );
  const [selectedModules, setSelectedModules] = React.useState<string[]>([
    'core',
  ]);
  const [submitting, setSubmitting] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);
  const isSubmittingRef = React.useRef(false);

  React.useEffect(() => {
    if (visible && user) {
      setSelectedPermissions(
        Array.isArray(user.permissions) ? user.permissions : [],
      );
      setSelectedModules(
        Array.isArray(user.modules) && user.modules.length > 0
          ? user.modules
          : ['core'],
      );
      setError(null);
      setSubmitting(false);
      isSubmittingRef.current = false;
    }
  }, [visible, user]);

  const togglePermission = React.useCallback((key: string) => {
    setSelectedPermissions(prev =>
      prev.includes(key) ? prev.filter(p => p !== key) : [...prev, key],
    );
  }, []);

  const toggleModule = React.useCallback((key: string) => {
    setSelectedModules(prev =>
      prev.includes(key) ? prev.filter(m => m !== key) : [...prev, key],
    );
  }, []);

  const selectAllPermissionsInGroup = React.useCallback(
    (perms: readonly PermissionOption[]) => {
      const keys = perms.map(p => p.key);
      setSelectedPermissions(prev => [...new Set([...prev, ...keys])]);
    },
    [],
  );

  const clearPermissionsInGroup = React.useCallback(
    (perms: readonly PermissionOption[]) => {
      const keys = new Set(perms.map(p => p.key));
      setSelectedPermissions(prev => prev.filter(p => !keys.has(p)));
    },
    [],
  );

  const handleSubmit = React.useCallback(async () => {
    if (!user || isSubmittingRef.current) {
      return;
    }
    const targetUserId = user.id || user._id || '';
    if (!targetUserId) {
      setError('Invalid user account selected.');
      return;
    }

    setError(null);
    isSubmittingRef.current = true;
    setSubmitting(true);
    try {
      await updateUserAccess(targetUserId, {
        permissions: selectedPermissions,
        modules: selectedModules,
      });
      onSuccess(`Access updated successfully for ${user.name}`);
      onClose();
    } catch (err) {
      setError(normalizeApiError(err).message);
    } finally {
      isSubmittingRef.current = false;
      setSubmitting(false);
    }
  }, [onClose, onSuccess, selectedModules, selectedPermissions, user]);

  if (!user) {
    return null;
  }

  return (
    <AppModal
      visible={visible}
      onClose={onClose}
      title="Manage User Access"
      description={`Configure module access and system permissions for ${user.name}`}
      size="large"
      testID="manage-access-modal"
      footer={
        <View style={styles.footerRow}>
          <AppButton
            title="Cancel"
            variant="outline"
            onPress={onClose}
            disabled={submitting}
            testID="manage-access-cancel-btn"
          />
          <AppButton
            title={submitting ? 'Saving...' : 'Save Access'}
            onPress={handleSubmit}
            loading={submitting}
            disabled={submitting}
            testID="manage-access-save-btn"
          />
        </View>
      }
    >
      <View style={styles.sectionBody}>
        {error ? (
          <AppAlert
            variant="error"
            message={error}
            onDismiss={() => setError(null)}
          />
        ) : null}

        <View style={styles.modalUserSummary}>
          <AppAvatar name={user.name} size="medium" />
          <View style={styles.flexText}>
            <AppText variant="body" weight="bold">
              {user.name}
            </AppText>
            <AppText variant="caption" color="textSecondary">
              {user.email} • {user.positionName || 'No Position'}
            </AppText>
          </View>
          <AppBadge
            label={user.role === 'admin' ? 'Admin' : 'Employee'}
            variant="info"
          />
        </View>

        <View style={styles.modalSection}>
          <AppText variant="label" weight="bold">
            Module Access
          </AppText>
          <AppText variant="caption" color="textSecondary">
            Grant this user access to business modules. Core Platform is automatically active.
          </AppText>
          {MODULE_OPTIONS.map(mod => {
            const isChecked = selectedModules.includes(mod.key);
            return (
              <Pressable
                key={mod.key}
                onPress={() => toggleModule(mod.key)}
                style={[styles.optionCard, isChecked && styles.optionCardSelected]}
                accessibilityRole="checkbox"
                accessibilityState={{ checked: isChecked }}
                testID={`module-option-${mod.key}`}
              >
                <AppCheckbox
                  checked={isChecked}
                  onChange={() => toggleModule(mod.key)}
                  label={mod.label}
                  description={mod.description}
                />
              </Pressable>
            );
          })}
        </View>

        <AppDivider />

        <View style={styles.modalSection}>
          <AppText variant="label" weight="bold">
            System Permissions
          </AppText>
          <AppText variant="caption" color="textSecondary">
            Grant explicit granular permissions to this account.
          </AppText>

          {PERMISSION_GROUPS.map(group => {
            if (group.subsections) {
              return (
                <View key={group.title} style={styles.groupCard}>
                  <View style={styles.flexText}>
                    <AppText variant="bodySmall" weight="bold">
                      {group.title}
                    </AppText>
                    <AppText variant="caption" color="textSecondary">
                      {group.description}
                    </AppText>
                  </View>

                  {group.subsections.map(sub => {
                    const subKeys = sub.permissions.map(p => p.key);
                    const allSelected = subKeys.every(k =>
                      selectedPermissions.includes(k),
                    );
                    return (
                      <View key={sub.title} style={styles.subsectionCard}>
                        <View style={styles.rowBetweenWrap}>
                          <View style={styles.flexText}>
                            <View style={styles.badgeRow}>
                              <AppText
                                variant="caption"
                                weight="bold"
                                color={
                                  sub.isDefaultGroup ? 'success' : 'primary'
                                }
                              >
                                {sub.title}
                              </AppText>
                              {sub.isDefaultGroup ? (
                                <AppBadge
                                  label="Default Active"
                                  variant="success"
                                />
                              ) : null}
                            </View>
                            <AppText variant="caption" color="textSecondary">
                              {sub.subtitle}
                            </AppText>
                          </View>

                          {!sub.isDefaultGroup ? (
                            <View style={styles.actionRow}>
                              <AppButton
                                title="Select All"
                                variant="text"
                                size="small"
                                disabled={allSelected}
                                onPress={() =>
                                  selectAllPermissionsInGroup(sub.permissions)
                                }
                              />
                              <AppButton
                                title="Clear"
                                variant="text"
                                size="small"
                                onPress={() =>
                                  clearPermissionsInGroup(sub.permissions)
                                }
                              />
                            </View>
                          ) : null}
                        </View>

                        {sub.isDefaultGroup ? (
                          <View style={styles.modalSection}>
                            {sub.permissions.map(option => (
                              <View
                                key={option.key}
                                style={styles.defaultPermissionCard}
                              >
                                <View style={styles.flexText}>
                                  <AppText variant="bodySmall" weight="semibold">
                                    {option.label}
                                  </AppText>
                                  <AppText
                                    variant="caption"
                                    color="textSecondary"
                                  >
                                    {option.description}
                                  </AppText>
                                </View>
                                <AppIcon
                                  icon={CheckCircle2}
                                  size="md"
                                  color={colors.success}
                                />
                              </View>
                            ))}
                          </View>
                        ) : (
                          <View style={styles.modalSection}>
                            {sub.permissions.map(option => (
                              <PermissionOptionCard
                                key={option.key}
                                option={option}
                                isChecked={selectedPermissions.includes(
                                  option.key,
                                )}
                                onToggle={togglePermission}
                              />
                            ))}
                          </View>
                        )}
                      </View>
                    );
                  })}
                </View>
              );
            }

            const groupPerms = group.permissions ?? [];
            const allSelected = groupPerms.every(p =>
              selectedPermissions.includes(p.key),
            );

            return (
              <View key={group.title} style={styles.groupCard}>
                <View style={styles.rowBetweenWrap}>
                  <View style={styles.flexText}>
                    <AppText variant="bodySmall" weight="bold">
                      {group.title}
                    </AppText>
                    <AppText variant="caption" color="textSecondary">
                      {group.description}
                    </AppText>
                  </View>
                  <View style={styles.actionRow}>
                    <AppButton
                      title="Select All"
                      variant="text"
                      size="small"
                      disabled={allSelected}
                      onPress={() => selectAllPermissionsInGroup(groupPerms)}
                    />
                    <AppButton
                      title="Clear"
                      variant="text"
                      size="small"
                      onPress={() => clearPermissionsInGroup(groupPerms)}
                    />
                  </View>
                </View>

                <View style={styles.modalSection}>
                  {groupPerms.map(option => (
                    <PermissionOptionCard
                      key={option.key}
                      option={option}
                      isChecked={selectedPermissions.includes(option.key)}
                      onToggle={togglePermission}
                    />
                  ))}
                </View>
              </View>
            );
          })}
        </View>
      </View>
    </AppModal>
  );
}
