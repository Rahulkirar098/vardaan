import React from 'react';
import { View } from 'react-native';
import { Formik, type FormikHelpers } from 'formik';
import * as Yup from 'yup';
import {
  AppAlert,
  AppButton,
  AppInput,
  AppModal,
  AppSelect,
  AppText,
} from '../../../components/common';
import {
  createHospital,
  normalizeApiError,
  updateHospital,
  type HospitalPayload,
  type HospitalRecord,
} from '../../../services/api';
import styles from './styles';

export const TIMEZONE_OPTIONS = [
  { label: 'India — Asia/Kolkata', value: 'Asia/Kolkata' },
  { label: 'UAE — Asia/Dubai', value: 'Asia/Dubai' },
  { label: 'Singapore — Asia/Singapore', value: 'Asia/Singapore' },
  { label: 'UK — Europe/London', value: 'Europe/London' },
  { label: 'US East — America/New_York', value: 'America/New_York' },
];

export const getTimezoneDisplay = (timezone?: string | null): string => {
  const value = timezone?.trim();
  if (!value) {
    return 'India — Asia/Kolkata';
  }
  const match = TIMEZONE_OPTIONS.find(option => option.value === value);
  return match ? match.label : value;
};

interface HospitalFormValues {
  name: string;
  code: string;
  registrationNumber: string;
  timezone: string;
  phone: string;
  email: string;
  website: string;
  addressLine1: string;
  addressLine2: string;
  city: string;
  state: string;
  country: string;
  pincode: string;
}

const buildValidationSchema = (isCreate: boolean) =>
  Yup.object({
    name: Yup.string().trim().required('Hospital name is required.'),
    code: Yup.string().trim().required('Hospital code is required.'),
    registrationNumber: Yup.string().trim(),
    timezone: Yup.string().trim().required('Timezone is required.'),
    phone: Yup.string().trim(),
    email: Yup.string()
      .trim()
      .test(
        'valid-email-when-present',
        'Please enter a valid email address.',
        value => !value || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value),
      ),
    website: Yup.string().trim(),
    addressLine1: Yup.string().trim(),
    addressLine2: Yup.string().trim(),
    city: isCreate
      ? Yup.string().trim().required('City is required.')
      : Yup.string().trim(),
    state: isCreate
      ? Yup.string().trim().required('State is required.')
      : Yup.string().trim(),
    country: Yup.string().trim(),
    pincode: Yup.string().trim(),
  });

const createHospitalSchema = buildValidationSchema(true);
const editHospitalSchema = buildValidationSchema(false);

const buildInitialValues = (
  hospital?: HospitalRecord | null,
): HospitalFormValues => ({
  name: hospital?.name ?? '',
  code: hospital?.code ?? '',
  registrationNumber: hospital?.registrationNumber ?? '',
  timezone: hospital?.timezone || 'Asia/Kolkata',
  phone: hospital?.contact?.phone ?? '',
  email: hospital?.contact?.email ?? '',
  website: hospital?.contact?.website ?? '',
  addressLine1: hospital?.address?.addressLine1 ?? '',
  addressLine2: hospital?.address?.addressLine2 ?? '',
  city: hospital?.address?.city ?? '',
  state: hospital?.address?.state ?? '',
  country: hospital?.address?.country || 'India',
  pincode: hospital?.address?.pincode ?? '',
});

const buildHospitalPayload = (values: HospitalFormValues): HospitalPayload => ({
  name: values.name.trim(),
  code: values.code.trim(),
  registrationNumber: values.registrationNumber.trim() || null,
  timezone: values.timezone.trim() || 'Asia/Kolkata',
  contact: {
    phone: values.phone.trim(),
    email: values.email.trim(),
    website: values.website.trim() || null,
  },
  address: {
    addressLine1: values.addressLine1.trim(),
    addressLine2: values.addressLine2.trim() || null,
    city: values.city.trim(),
    state: values.state.trim(),
    country: values.country.trim() || 'India',
    pincode: values.pincode.trim(),
  },
});

interface HospitalFormModalProps {
  mode: 'create' | 'edit';
  visible: boolean;
  hospital?: HospitalRecord | null;
  onClose: () => void;
  onSuccess: (message: string, savedHospital?: HospitalRecord | null) => void;
}

function HospitalFormModal({
  mode,
  visible,
  hospital,
  onClose,
  onSuccess,
}: HospitalFormModalProps) {
  const isCreate = mode === 'create';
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
  }, [visible, hospital?._id, hospital?.id]);

  const initialValues = React.useMemo(
    () => (isCreate ? buildInitialValues(null) : buildInitialValues(hospital)),
    [hospital, isCreate],
  );

  const validationSchema = isCreate
    ? createHospitalSchema
    : editHospitalSchema;

  const hospitalId = hospital?._id || hospital?.id || '';

  const handleFormSubmit = async (
    values: HospitalFormValues,
    helpers: FormikHelpers<HospitalFormValues>,
  ) => {
    if (isSubmittingRef.current) {
      helpers.setSubmitting(false);
      return;
    }

    if (!isCreate && !hospitalId) {
      setApiError('Unable to determine the hospital ID to update.');
      helpers.setSubmitting(false);
      return;
    }

    isSubmittingRef.current = true;
    setIsFormSubmitting(true);
    setApiError(null);

    try {
      const payload = buildHospitalPayload(values);
      const response = isCreate
        ? await createHospital(payload)
        : await updateHospital(hospitalId, payload);

      const fallbackMessage = isCreate
        ? 'Hospital created successfully.'
        : 'Hospital profile updated successfully.';
      const successMessage = response.message?.trim() || fallbackMessage;

      onClose();
      onSuccess(successMessage, response.data ?? null);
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
          ? 'Enter your hospital identity, contact details, and primary address.'
          : 'Update your hospital profile, contact information, and address.'
      }
      footer={
        <View style={styles.modalFooter}>
          <AppButton
            disabled={isFormSubmitting}
            onPress={onClose}
            size="small"
            testID={
              isCreate ? 'hospital-create-cancel' : 'hospital-edit-cancel'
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
              isCreate ? 'hospital-create-submit' : 'hospital-edit-submit'
            }
            title={isCreate ? 'Create Hospital' : 'Save Changes'}
            variant="primary"
          />
        </View>
      }
      onClose={onClose}
      scrollable
      size="large"
      testID={isCreate ? 'hospital-create-modal' : 'hospital-edit-modal'}
      title={isCreate ? 'Create Hospital' : 'Edit Hospital Profile'}
      visible={visible}
    >
      <Formik<HospitalFormValues>
        enableReinitialize
        initialValues={initialValues}
        onSubmit={handleFormSubmit}
        validationSchema={validationSchema}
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

          const showError = (field: keyof HospitalFormValues) =>
            touched[field] || submitCount > 0 ? errors[field] : undefined;

          return (
            <View style={styles.modalFormBody}>
              {apiError ? (
                <AppAlert
                  message={apiError}
                  onDismiss={() => setApiError(null)}
                  testID={
                    isCreate
                      ? 'hospital-create-error-alert'
                      : 'hospital-edit-error-alert'
                  }
                  variant="error"
                />
              ) : null}

              <AppText variant="label" weight="semibold" color="textSecondary">
                Identity & Timezone
              </AppText>

              <AppInput
                disabled={isSubmitting || isFormSubmitting}
                error={showError('name')}
                label="Hospital Name"
                onBlur={() => setFieldTouched('name', true)}
                onChangeText={text => setFieldValue('name', text)}
                placeholder="e.g. City General Hospital"
                required
                testID="hospital-input-name"
                value={values.name}
              />

              <AppInput
                autoCapitalize="characters"
                disabled={isSubmitting || isFormSubmitting}
                error={showError('code')}
                label="Hospital Code"
                onBlur={() => setFieldTouched('code', true)}
                onChangeText={text => setFieldValue('code', text)}
                placeholder="e.g. CGH-01"
                required
                testID="hospital-input-code"
                value={values.code}
              />

              <AppInput
                disabled={isSubmitting || isFormSubmitting}
                error={showError('registrationNumber')}
                label="Registration No."
                onBlur={() => setFieldTouched('registrationNumber', true)}
                onChangeText={text => setFieldValue('registrationNumber', text)}
                placeholder="Medical council / statutory ID"
                testID="hospital-input-registration"
                value={values.registrationNumber}
              />

              <AppSelect
                disabled={isSubmitting || isFormSubmitting}
                error={showError('timezone')}
                label="Timezone"
                onChange={nextValue => {
                  if (nextValue) {
                    setFieldValue('timezone', nextValue);
                  }
                }}
                options={TIMEZONE_OPTIONS}
                required
                testID="hospital-select-timezone"
                value={values.timezone}
              />

              <View style={styles.modalSectionTitle}>
                <AppText
                  variant="label"
                  weight="semibold"
                  color="textSecondary"
                >
                  Contact Details
                </AppText>
              </View>

              <AppInput
                disabled={isSubmitting || isFormSubmitting}
                error={showError('phone')}
                label="Phone"
                onBlur={() => setFieldTouched('phone', true)}
                onChangeText={text => setFieldValue('phone', text)}
                placeholder="+91 98765 43210"
                testID="hospital-input-phone"
                type="phone"
                value={values.phone}
              />

              <AppInput
                autoCapitalize="none"
                disabled={isSubmitting || isFormSubmitting}
                error={showError('email')}
                label="Email"
                onBlur={() => setFieldTouched('email', true)}
                onChangeText={text => setFieldValue('email', text)}
                placeholder="contact@hospital.org"
                testID="hospital-input-email"
                type="email"
                value={values.email}
              />

              <AppInput
                autoCapitalize="none"
                disabled={isSubmitting || isFormSubmitting}
                error={showError('website')}
                label="Website"
                onBlur={() => setFieldTouched('website', true)}
                onChangeText={text => setFieldValue('website', text)}
                placeholder="https://hospital.org"
                testID="hospital-input-website"
                value={values.website}
              />

              <View style={styles.modalSectionTitle}>
                <AppText
                  variant="label"
                  weight="semibold"
                  color="textSecondary"
                >
                  Address
                </AppText>
              </View>

              <AppInput
                disabled={isSubmitting || isFormSubmitting}
                error={showError('addressLine1')}
                label="Address Line 1"
                onBlur={() => setFieldTouched('addressLine1', true)}
                onChangeText={text => setFieldValue('addressLine1', text)}
                placeholder="Street, building, or block"
                testID="hospital-input-address1"
                value={values.addressLine1}
              />

              <AppInput
                disabled={isSubmitting || isFormSubmitting}
                error={showError('addressLine2')}
                label="Address Line 2"
                onBlur={() => setFieldTouched('addressLine2', true)}
                onChangeText={text => setFieldValue('addressLine2', text)}
                placeholder="Area or landmark (optional)"
                testID="hospital-input-address2"
                value={values.addressLine2}
              />

              <AppInput
                disabled={isSubmitting || isFormSubmitting}
                error={showError('city')}
                label="City"
                onBlur={() => setFieldTouched('city', true)}
                onChangeText={text => setFieldValue('city', text)}
                placeholder="City"
                required={isCreate}
                testID="hospital-input-city"
                value={values.city}
              />

              <AppInput
                disabled={isSubmitting || isFormSubmitting}
                error={showError('state')}
                label="State"
                onBlur={() => setFieldTouched('state', true)}
                onChangeText={text => setFieldValue('state', text)}
                placeholder="State / Province"
                required={isCreate}
                testID="hospital-input-state"
                value={values.state}
              />

              <AppInput
                disabled={isSubmitting || isFormSubmitting}
                error={showError('country')}
                label="Country"
                onBlur={() => setFieldTouched('country', true)}
                onChangeText={text => setFieldValue('country', text)}
                placeholder="India"
                testID="hospital-input-country"
                value={values.country}
              />

              <AppInput
                disabled={isSubmitting || isFormSubmitting}
                error={showError('pincode')}
                label="Pincode"
                onBlur={() => setFieldTouched('pincode', true)}
                onChangeText={text => setFieldValue('pincode', text)}
                placeholder="Postal / ZIP code"
                testID="hospital-input-pincode"
                value={values.pincode}
              />
            </View>
          );
        }}
      </Formik>
    </AppModal>
  );
}

export interface CreateHospitalModalProps {
  visible: boolean;
  onClose: () => void;
  onSuccess: (message: string, savedHospital?: HospitalRecord | null) => void;
}

export function CreateHospitalModal(props: CreateHospitalModalProps) {
  return <HospitalFormModal {...props} mode="create" />;
}

export interface EditHospitalModalProps {
  visible: boolean;
  hospital: HospitalRecord | null;
  onClose: () => void;
  onSuccess: (message: string, savedHospital?: HospitalRecord | null) => void;
}

export function EditHospitalModal(props: EditHospitalModalProps) {
  return <HospitalFormModal {...props} mode="edit" />;
}
