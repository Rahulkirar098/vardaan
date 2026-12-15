import React from 'react';
import { Pressable, View } from 'react-native';
import { CalendarDays } from 'lucide-react-native';
import { Formik, type FormikHelpers } from 'formik';
import * as Yup from 'yup';
import {
  AppAlert,
  AppButton,
  AppCheckbox,
  AppIcon,
  AppInput,
  AppModal,
  AppText,
} from '../../../components/common';
import {
  createPosition,
  normalizeApiError,
  updatePosition,
  updatePositionStatus,
  type DayOfWeek,
  type DayScheduleConfig,
  type PositionRecord,
} from '../../../services/api';
import { colors } from '../../../theme';
import {
  AVAILABLE_MODULES,
  DEFAULT_SCHEDULE,
  normalizeScheduleForState,
  ScheduleEditor,
} from './components';
import styles from './styles';

interface PositionFormValues {
  name: string;
}

const positionValidationSchema = Yup.object({
  name: Yup.string().trim().required('Position name is required.'),
});

interface PositionFormModalProps {
  mode: 'create' | 'edit';
  visible: boolean;
  position?: PositionRecord | null;
  onClose: () => void;
  onSuccess: (message: string) => void;
}

function PositionFormModal({
  mode,
  visible,
  position,
  onClose,
  onSuccess,
}: PositionFormModalProps) {
  const isCreate = mode === 'create';
  const [defaultModules, setDefaultModules] = React.useState<string[]>([
    'hrms',
  ]);
  const [rosterEligible, setRosterEligible] = React.useState(false);
  const [workSchedule, setWorkSchedule] = React.useState<
    Record<DayOfWeek, DayScheduleConfig>
  >(() => normalizeScheduleForState(DEFAULT_SCHEDULE));
  const [apiError, setApiError] = React.useState<string | null>(null);
  const [isFormSubmitting, setIsFormSubmitting] = React.useState(false);

  const isSubmittingRef = React.useRef(false);
  const submitRef = React.useRef<(() => void) | null>(null);

  React.useEffect(() => {
    if (visible) {
      setDefaultModules(position ? position.defaultModules || [] : ['hrms']);
      setRosterEligible(Boolean(position?.rosterEligible));
      setWorkSchedule(
        normalizeScheduleForState(position?.workSchedule || DEFAULT_SCHEDULE),
      );
      setApiError(null);
      setIsFormSubmitting(false);
      isSubmittingRef.current = false;
    }
  }, [visible, position]);

  const toggleModule = (modKey: string) => {
    setDefaultModules(prev =>
      prev.includes(modKey) ? prev.filter(k => k !== modKey) : [...prev, modKey],
    );
  };

  const handleFormSubmit = async (
    values: PositionFormValues,
    helpers: FormikHelpers<PositionFormValues>,
  ) => {
    if (isSubmittingRef.current) {
      helpers.setSubmitting(false);
      return;
    }

    isSubmittingRef.current = true;
    setIsFormSubmitting(true);
    setApiError(null);

    try {
      const payload = {
        name: values.name.trim(),
        defaultModules,
        rosterEligible,
        workSchedule: rosterEligible ? null : workSchedule,
      };

      if (isCreate) {
        await createPosition(payload);
        helpers.resetForm();
        onClose();
        onSuccess('Position created successfully.');
      } else if (position) {
        await updatePosition(position._id, payload);
        onClose();
        onSuccess('Position updated successfully.');
      }
    } catch (error) {
      const normalized = normalizeApiError(error);
      setApiError(normalized.message);
    } finally {
      isSubmittingRef.current = false;
      setIsFormSubmitting(false);
      helpers.setSubmitting(false);
    }
  };

  return (
    <AppModal
      closeOnBackdropPress={!isFormSubmitting}
      closeOnBackButton={!isFormSubmitting}
      description={
        isCreate
          ? 'Configure position name, default module access, and work schedule expectations.'
          : 'Update position designation details and schedule rules.'
      }
      footer={
        <View style={styles.modalFooter}>
          <AppButton
            disabled={isFormSubmitting}
            onPress={onClose}
            size="small"
            testID={
              isCreate ? 'position-create-cancel' : 'position-edit-cancel'
            }
            title="Cancel"
            variant="outline"
          />
          <AppButton
            disabled={isFormSubmitting}
            loading={isFormSubmitting}
            onPress={() => submitRef.current?.()}
            size="small"
            testID={
              isCreate ? 'position-create-submit' : 'position-edit-submit'
            }
            title={isCreate ? 'Add Position' : 'Save Changes'}
            variant="primary"
          />
        </View>
      }
      onClose={onClose}
      scrollable
      size="large"
      testID={isCreate ? 'position-create-modal' : 'position-edit-modal'}
      title={isCreate ? 'Add New Position' : 'Edit Position'}
      visible={visible}
    >
      <Formik<PositionFormValues>
        enableReinitialize
        initialValues={{ name: isCreate ? '' : position?.name || '' }}
        onSubmit={handleFormSubmit}
        validationSchema={positionValidationSchema}
      >
        {({
          values,
          errors,
          touched,
          submitCount,
          setFieldValue,
          setFieldTouched,
          handleSubmit,
          isSubmitting,
        }) => {
          submitRef.current = () => {
            handleSubmit();
          };

          const nameError =
            touched.name || submitCount > 0 ? errors.name : undefined;

          return (
            <View style={styles.modalFormBody}>
              {apiError ? (
                <AppAlert
                  message={apiError}
                  onDismiss={() => setApiError(null)}
                  testID={
                    isCreate
                      ? 'position-create-error-alert'
                      : 'position-edit-error-alert'
                  }
                  variant="error"
                />
              ) : null}

              <AppInput
                disabled={isSubmitting || isFormSubmitting}
                error={nameError}
                label="Position Name"
                onBlur={() => setFieldTouched('name', true)}
                onChangeText={text => setFieldValue('name', text)}
                placeholder="e.g. Senior Cardiologist, HR Manager"
                required
                testID="position-input-name"
                value={values.name}
              />

              <View style={styles.modalSectionHeader}>
                <AppText color="textPrimary" variant="label" weight="semibold">
                  Default Module Access
                </AppText>
                <AppText color="textSecondary" variant="caption">
                  Employees invited with this position will automatically
                  receive access to selected modules.
                </AppText>
              </View>

              {AVAILABLE_MODULES.map(mod => {
                const isChecked = defaultModules.includes(mod.key);
                return (
                  <Pressable
                    key={mod.key}
                    disabled={isSubmitting || isFormSubmitting}
                    onPress={() => toggleModule(mod.key)}
                    style={[
                      styles.optionCard,
                      isChecked && styles.optionCardSelected,
                    ]}
                    testID={`position-module-${mod.key}`}
                  >
                    <AppCheckbox
                      checked={isChecked}
                      description={mod.description}
                      disabled={isSubmitting || isFormSubmitting}
                      label={mod.label}
                      onChange={() => toggleModule(mod.key)}
                    />
                  </Pressable>
                );
              })}

              <Pressable
                disabled={isSubmitting || isFormSubmitting}
                onPress={() => setRosterEligible(prev => !prev)}
                style={[
                  styles.optionCard,
                  rosterEligible && styles.optionCardSelected,
                ]}
                testID="position-roster-eligible-toggle"
              >
                <AppCheckbox
                  checked={rosterEligible}
                  description="Allow employees with this position to be assigned to hospital duty rosters."
                  disabled={isSubmitting || isFormSubmitting}
                  label="Roster Eligible"
                  onChange={setRosterEligible}
                />
              </Pressable>

              {rosterEligible ? (
                <View
                  style={styles.infoNoticeBox}
                  testID="position-roster-model-notice"
                >
                  <AppIcon icon={CalendarDays} size="sm" color={colors.info} />
                  <View style={styles.flexText}>
                    <AppText color="info" variant="bodySmall" weight="bold">
                      Roster Employment Model Active
                    </AppText>
                    <AppText color="textSecondary" variant="caption">
                      Roster-eligible employees receive their expected work
                      schedule through hospital duty roster assignments instead
                      of normal employment timings.
                    </AppText>
                  </View>
                </View>
              ) : (
                <View style={styles.modalFormBody}>
                  <View style={styles.modalSectionHeader}>
                    <AppText
                      color="textPrimary"
                      variant="label"
                      weight="semibold"
                    >
                      Normal Employment Work Schedule & Shift Timing
                    </AppText>
                    <AppText color="textSecondary" variant="caption">
                      Configure working days and shift timings when not assigned
                      to duty rosters.
                    </AppText>
                  </View>
                  <ScheduleEditor
                    disabled={isSubmitting || isFormSubmitting}
                    onChange={setWorkSchedule}
                    value={workSchedule}
                  />
                </View>
              )}
            </View>
          );
        }}
      </Formik>
    </AppModal>
  );
}

export interface CreatePositionModalProps {
  visible: boolean;
  onClose: () => void;
  onSuccess: (message: string) => void;
}

export function CreatePositionModal(props: CreatePositionModalProps) {
  return <PositionFormModal {...props} mode="create" />;
}

export interface EditPositionModalProps {
  visible: boolean;
  position: PositionRecord | null;
  onClose: () => void;
  onSuccess: (message: string) => void;
}

export function EditPositionModal(props: EditPositionModalProps) {
  return <PositionFormModal {...props} mode="edit" />;
}

export interface PositionStatusConfirmModalProps {
  visible: boolean;
  position: PositionRecord | null;
  onClose: () => void;
  onSuccess: (message: string) => void;
}

export function PositionStatusConfirmModal({
  visible,
  position,
  onClose,
  onSuccess,
}: PositionStatusConfirmModalProps) {
  const [isSubmitting, setIsSubmitting] = React.useState(false);
  const [apiError, setApiError] = React.useState<string | null>(null);

  React.useEffect(() => {
    if (visible) {
      setIsSubmitting(false);
      setApiError(null);
    }
  }, [visible, position?._id]);

  if (!position) {
    return null;
  }

  const isActive = position.status !== 'inactive';
  const nextStatus = isActive ? 'inactive' : 'active';

  const handleConfirm = async () => {
    if (isSubmitting) {
      return;
    }
    setIsSubmitting(true);
    setApiError(null);
    try {
      await updatePositionStatus(position._id, nextStatus);
      onClose();
      onSuccess(
        `Position ${nextStatus === 'active' ? 'activated' : 'deactivated'} successfully.`,
      );
    } catch (error) {
      const normalized = normalizeApiError(error);
      setApiError(normalized.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <AppModal
      closeOnBackdropPress={!isSubmitting}
      closeOnBackButton={!isSubmitting}
      description={`Are you sure you want to ${isActive ? 'deactivate' : 'activate'} the position "${position.name}"?`}
      footer={
        <View style={styles.modalFooter}>
          <AppButton
            disabled={isSubmitting}
            onPress={onClose}
            size="small"
            testID="position-status-cancel"
            title="Cancel"
            variant="outline"
          />
          <AppButton
            disabled={isSubmitting}
            loading={isSubmitting}
            onPress={handleConfirm}
            size="small"
            testID="position-status-confirm"
            title={isActive ? 'Deactivate' : 'Activate'}
            variant={isActive ? 'danger' : 'primary'}
          />
        </View>
      }
      onClose={onClose}
      size="small"
      testID="position-status-modal"
      title={isActive ? 'Deactivate Position?' : 'Activate Position?'}
      visible={visible}
    >
      {apiError ? (
        <AppAlert
          message={apiError}
          onDismiss={() => setApiError(null)}
          variant="error"
        />
      ) : null}
    </AppModal>
  );
}
