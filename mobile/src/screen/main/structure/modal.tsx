import React from 'react';
import { View } from 'react-native';
import { Formik, type FormikHelpers } from 'formik';
import * as Yup from 'yup';
import {
  AppAlert,
  AppButton,
  AppInput,
  AppModal,
} from '../../../components/common';
import {
  createFloor,
  createRoom,
  deactivateFloor,
  deactivateRoom,
  normalizeApiError,
  updateFloor,
  updateRoom,
  type FloorRecord,
  type RoomRecord,
} from '../../../services/api';
import styles from './styles';

interface FloorFormValues {
  name: string;
  floorNumber: string;
  code: string;
  description: string;
}

interface RoomFormValues {
  name: string;
  code: string;
  description: string;
}

const floorValidationSchema = Yup.object({
  name: Yup.string().trim().required('Floor name is required.'),
  floorNumber: Yup.string()
    .trim()
    .required('A valid floor number is required.')
    .test(
      'is-valid-number',
      'A valid floor number is required.',
      value =>
        value !== undefined &&
        value !== '' &&
        /^-?\d+$/.test(value.trim()) &&
        Number.isInteger(Number(value.trim())),
    ),
  code: Yup.string(),
  description: Yup.string(),
});

const roomValidationSchema = Yup.object({
  name: Yup.string().trim().required('Room name is required.'),
  code: Yup.string(),
  description: Yup.string(),
});

export interface FloorFormModalProps {
  visible: boolean;
  hospitalId: string;
  editFloor?: FloorRecord | null;
  onClose: () => void;
  onSuccess: (message: string) => void;
}

export function FloorFormModal({
  visible,
  hospitalId,
  editFloor = null,
  onClose,
  onSuccess,
}: FloorFormModalProps) {
  const isEdit = Boolean(editFloor);
  const [apiError, setApiError] = React.useState<string | null>(null);
  const [isFormSubmitting, setIsFormSubmitting] = React.useState(false);

  const isSubmittingRef = React.useRef(false);
  const submitRef = React.useRef<(() => void) | null>(null);

  React.useEffect(() => {
    if (visible) {
      setApiError(null);
      setIsFormSubmitting(false);
      isSubmittingRef.current = false;
    }
  }, [visible, editFloor]);

  const handleFormSubmit = async (
    values: FloorFormValues,
    helpers: FormikHelpers<FloorFormValues>,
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
        floorNumber: parseInt(values.floorNumber.trim(), 10),
        code: values.code.trim() || null,
        description: values.description.trim() || null,
      };

      if (editFloor) {
        await updateFloor(hospitalId, editFloor._id, payload);
        onClose();
        onSuccess('Floor updated successfully.');
      } else {
        await createFloor(hospitalId, payload);
        onClose();
        onSuccess('Floor created successfully.');
      }
    } catch (error) {
      const normalized = normalizeApiError(error);
      setApiError(normalized.message || 'Unable to save floor.');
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
        isEdit
          ? 'Update the floor details for your hospital.'
          : 'Define a new floor level for your hospital structure.'
      }
      footer={
        <View style={styles.modalFooter}>
          <AppButton
            disabled={isFormSubmitting}
            onPress={onClose}
            size="small"
            testID="floor-form-cancel"
            title="Cancel"
            variant="outline"
          />
          <AppButton
            disabled={isFormSubmitting}
            loading={isFormSubmitting}
            onPress={() => submitRef.current?.()}
            size="small"
            testID="floor-form-submit"
            title={isEdit ? 'Save Changes' : 'Add Floor'}
            variant="primary"
          />
        </View>
      }
      onClose={onClose}
      scrollable
      size="medium"
      testID="floor-form-modal"
      title={isEdit ? 'Edit Floor' : 'Add Floor'}
      visible={visible}
    >
      <Formik<FloorFormValues>
        enableReinitialize
        initialValues={{
          name: editFloor?.name || '',
          floorNumber:
            editFloor && editFloor.floorNumber !== undefined
              ? String(editFloor.floorNumber)
              : '',
          code: editFloor?.code || '',
          description: editFloor?.description || '',
        }}
        onSubmit={handleFormSubmit}
        validationSchema={floorValidationSchema}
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
          const floorNumberError =
            touched.floorNumber || submitCount > 0
              ? errors.floorNumber
              : undefined;

          return (
            <View style={styles.formStack}>
              {apiError ? (
                <AppAlert
                  message={apiError}
                  onDismiss={() => setApiError(null)}
                  testID="floor-form-error-alert"
                  variant="error"
                />
              ) : null}

              <AppInput
                disabled={isSubmitting || isFormSubmitting}
                error={nameError}
                label="Floor Name"
                onBlur={() => setFieldTouched('name', true)}
                onChangeText={text => setFieldValue('name', text)}
                placeholder="e.g. Ground Floor, 2nd Floor"
                required
                testID="floor-input-name"
                value={values.name}
              />

              <AppInput
                disabled={isSubmitting || isFormSubmitting}
                error={floorNumberError}
                helperText="Numeric representation (e.g. 0 for Ground Floor, -1 for Basement)"
                keyboardType="numbers-and-punctuation"
                label="Floor Number"
                onBlur={() => setFieldTouched('floorNumber', true)}
                onChangeText={text => setFieldValue('floorNumber', text)}
                placeholder="e.g. 0, 1, 2, -1"
                required
                testID="floor-input-number"
                value={values.floorNumber}
              />

              <AppInput
                disabled={isSubmitting || isFormSubmitting}
                label="Code"
                onBlur={() => setFieldTouched('code', true)}
                onChangeText={text => setFieldValue('code', text)}
                placeholder="e.g. GF, F1, F2"
                testID="floor-input-code"
                value={values.code}
              />

              <AppInput
                disabled={isSubmitting || isFormSubmitting}
                label="Description"
                multiline
                numberOfLines={3}
                onBlur={() => setFieldTouched('description', true)}
                onChangeText={text => setFieldValue('description', text)}
                placeholder="Optional notes or details about this floor"
                testID="floor-input-description"
                value={values.description}
              />
            </View>
          );
        }}
      </Formik>
    </AppModal>
  );
}

export interface RoomFormModalProps {
  visible: boolean;
  hospitalId: string;
  floorId: string;
  editRoom?: RoomRecord | null;
  onClose: () => void;
  onSuccess: (message: string) => void;
}

export function RoomFormModal({
  visible,
  hospitalId,
  floorId,
  editRoom = null,
  onClose,
  onSuccess,
}: RoomFormModalProps) {
  const isEdit = Boolean(editRoom);
  const [apiError, setApiError] = React.useState<string | null>(null);
  const [isFormSubmitting, setIsFormSubmitting] = React.useState(false);

  const isSubmittingRef = React.useRef(false);
  const submitRef = React.useRef<(() => void) | null>(null);

  React.useEffect(() => {
    if (visible) {
      setApiError(null);
      setIsFormSubmitting(false);
      isSubmittingRef.current = false;
    }
  }, [visible, editRoom]);

  const handleFormSubmit = async (
    values: RoomFormValues,
    helpers: FormikHelpers<RoomFormValues>,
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
        code: values.code.trim() || null,
        description: values.description.trim() || null,
      };

      if (editRoom) {
        await updateRoom(hospitalId, floorId, editRoom._id, payload);
        onClose();
        onSuccess('Room updated successfully.');
      } else {
        await createRoom(hospitalId, floorId, payload);
        onClose();
        onSuccess('Room created successfully.');
      }
    } catch (error) {
      const normalized = normalizeApiError(error);
      setApiError(normalized.message || 'Unable to save room.');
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
        isEdit
          ? 'Update the room or ward space details.'
          : 'Create a generic admin-named space on this floor (e.g. NICU, ICU, Emergency, Room 201).'
      }
      footer={
        <View style={styles.modalFooter}>
          <AppButton
            disabled={isFormSubmitting}
            onPress={onClose}
            size="small"
            testID="room-form-cancel"
            title="Cancel"
            variant="outline"
          />
          <AppButton
            disabled={isFormSubmitting}
            loading={isFormSubmitting}
            onPress={() => submitRef.current?.()}
            size="small"
            testID="room-form-submit"
            title={isEdit ? 'Save Changes' : 'Add Room'}
            variant="primary"
          />
        </View>
      }
      onClose={onClose}
      scrollable
      size="medium"
      testID="room-form-modal"
      title={isEdit ? 'Edit Room' : 'Add Room'}
      visible={visible}
    >
      <Formik<RoomFormValues>
        enableReinitialize
        initialValues={{
          name: editRoom?.name || '',
          code: editRoom?.code || '',
          description: editRoom?.description || '',
        }}
        onSubmit={handleFormSubmit}
        validationSchema={roomValidationSchema}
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
            <View style={styles.formStack}>
              {apiError ? (
                <AppAlert
                  message={apiError}
                  onDismiss={() => setApiError(null)}
                  testID="room-form-error-alert"
                  variant="error"
                />
              ) : null}

              <AppInput
                disabled={isSubmitting || isFormSubmitting}
                error={nameError}
                helperText="Enter any generic space or ward name (free text)"
                label="Room Name"
                onBlur={() => setFieldTouched('name', true)}
                onChangeText={text => setFieldValue('name', text)}
                placeholder="e.g. NICU, ICU, Emergency, Room 201"
                required
                testID="room-input-name"
                value={values.name}
              />

              <AppInput
                disabled={isSubmitting || isFormSubmitting}
                label="Code"
                onBlur={() => setFieldTouched('code', true)}
                onChangeText={text => setFieldValue('code', text)}
                placeholder="e.g. NICU-01, ICU-01, R201"
                testID="room-input-code"
                value={values.code}
              />

              <AppInput
                disabled={isSubmitting || isFormSubmitting}
                label="Description"
                multiline
                numberOfLines={3}
                onBlur={() => setFieldTouched('description', true)}
                onChangeText={text => setFieldValue('description', text)}
                placeholder="Optional room details or capacity notes"
                testID="room-input-description"
                value={values.description}
              />
            </View>
          );
        }}
      </Formik>
    </AppModal>
  );
}

export interface StructureDeactivateConfirmModalProps {
  visible: boolean;
  kind: 'floor' | 'room';
  hospitalId: string;
  floorId?: string;
  target: FloorRecord | RoomRecord | null;
  onClose: () => void;
  onSuccess: (message: string) => void;
}

export function StructureDeactivateConfirmModal({
  visible,
  kind,
  hospitalId,
  floorId,
  target,
  onClose,
  onSuccess,
}: StructureDeactivateConfirmModalProps) {
  const [isSubmitting, setIsSubmitting] = React.useState(false);
  const [apiError, setApiError] = React.useState<string | null>(null);

  React.useEffect(() => {
    if (visible) {
      setIsSubmitting(false);
      setApiError(null);
    }
  }, [visible, target?._id]);

  if (!target) {
    return null;
  }

  const isFloor = kind === 'floor';

  const handleConfirm = async () => {
    if (isSubmitting) {
      return;
    }

    setIsSubmitting(true);
    setApiError(null);

    try {
      if (isFloor) {
        await deactivateFloor(hospitalId, target._id);
        onClose();
        onSuccess('Floor deactivated successfully.');
      } else if (floorId) {
        await deactivateRoom(hospitalId, floorId, target._id);
        onClose();
        onSuccess('Room deactivated successfully.');
      }
    } catch (error) {
      const normalized = normalizeApiError(error);
      setApiError(
        normalized.message ||
          (isFloor
            ? 'Cannot deactivate this floor while it has active rooms.'
            : 'Unable to deactivate room.'),
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <AppModal
      closeOnBackdropPress={!isSubmitting}
      closeOnBackButton={!isSubmitting}
      description={
        isFloor
          ? `Are you sure you want to deactivate "${target.name}"? Floors with active rooms cannot be deactivated.`
          : `Are you sure you want to deactivate "${target.name}"?`
      }
      footer={
        <View style={styles.modalFooter}>
          <AppButton
            disabled={isSubmitting}
            onPress={onClose}
            size="small"
            testID="structure-deactivate-cancel"
            title="Cancel"
            variant="outline"
          />
          <AppButton
            disabled={isSubmitting}
            loading={isSubmitting}
            onPress={handleConfirm}
            size="small"
            testID="structure-deactivate-confirm"
            title="Deactivate"
            variant="danger"
          />
        </View>
      }
      onClose={onClose}
      size="small"
      testID="structure-deactivate-modal"
      title={isFloor ? 'Deactivate this floor?' : 'Deactivate this room?'}
      visible={visible}
    >
      {apiError ? (
        <AppAlert
          message={apiError}
          onDismiss={() => setApiError(null)}
          testID="structure-deactivate-error-alert"
          variant="error"
        />
      ) : null}
    </AppModal>
  );
}
