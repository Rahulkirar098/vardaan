import { useState } from 'react';
import { Link as RouterLink } from 'react-router-dom';
import {
  AppBar,
  Box,
  Grid,
  Paper,
  Stack,
  Toolbar,
} from '@mui/material';
import {
  CheckCircleOutlineRounded,
  DeleteForeverRounded,
  GavelRounded,
  HelpOutlineRounded,
  ScheduleRounded,
  SecurityRounded,
} from '@mui/icons-material';

import {
  normalizeApiError,
  requestAccountDeletion,
} from '../../../services/api';
import { colors } from '../../../theme/tokens';
import {
  AppAlert,
  AppButton,
  AppCheckbox,
  AppContainer,
  AppDivider,
  AppInput,
  AppSelect,
  AppText,
} from '../../../components/common';

const DELETION_REASONS = [
  {
    value: 'left_organization',
    label: 'Left hospital / no longer employed',
  },
  {
    value: 'no_longer_using_app',
    label: 'No longer using the Vardaan mobile or web app',
  },
  {
    value: 'privacy_request',
    label: 'Personal privacy / data removal request',
  },
  {
    value: 'duplicate_account',
    label: 'Duplicate or unused account',
  },
  {
    value: 'other',
    label: 'Other',
  },
];

const POLICY_SECTIONS = [
  {
    icon: HelpOutlineRounded,
    title: 'How to Request Account Deletion',
    items: [
      'Complete and submit the deletion request form on this page using the work email address linked to your Vardaan account.',
      'Because Vardaan accounts are provisioned by Hospital Administrators, we verify identity via your registered email or Hospital HR Administrator before finalizing removal.',
      'You may also contact your Hospital HR Administrator directly to initiate offboarding and account revocation.',
    ],
  },
  {
    icon: SecurityRounded,
    title: 'Personal Data That Will Be Deleted',
    items: [
      'Authentication credentials (login access, hashed password, password reset tokens, and active JWT sessions).',
      'Personal profile details (name, personal phone number, email login identity, and contact preferences).',
      'Granted application modules and explicit system access permissions.',
    ],
  },
  {
    icon: GavelRounded,
    title: 'Data Retained & Legal Purpose',
    items: [
      'Employment-linked hospital operational records (employee code, joining/last working dates, historical attendance & regularizations, leave logs, and published duty rosters) may be retained or anonymized by your Hospital Employer for payroll, labor law, tax, and clinical audit compliance.',
      'A minimal deletion audit record (reference ID, request timestamp, and completion status) is retained for compliance verification and security.',
    ],
  },
  {
    icon: ScheduleRounded,
    title: 'Deletion Processing Timeline',
    items: [
      'Identity and organization verification typically takes 3–5 business days from submission.',
      'Full deletion of your personal account profile and permanent revocation of mobile/web login access are completed within up to 30 days.',
    ],
  },
];

export default function DeleteAccount() {
  const [form, setForm] = useState(() => ({
    fullName: localStorage.getItem('userName') || '',
    email: localStorage.getItem('userEmail') || '',
    hospitalOrEmployeeId: '',
    reason: 'left_organization',
    additionalDetails: '',
    confirmed: false,
  }));
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [submittedResult, setSubmittedResult] = useState(null);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError('');

    const normalizedName = form.fullName.trim();
    const normalizedEmail = form.email.trim().toLowerCase();

    if (!normalizedName) {
      setError('Please enter your full name.');
      return;
    }

    if (
      !normalizedEmail ||
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)
    ) {
      setError('Please enter a valid registered email address.');
      return;
    }

    if (!form.confirmed) {
      setError(
        'Please check the confirmation box to acknowledge the deletion terms.',
      );
      return;
    }

    try {
      setSubmitting(true);
      const response = await requestAccountDeletion({
        fullName: normalizedName,
        email: normalizedEmail,
        hospitalOrEmployeeId: form.hospitalOrEmployeeId.trim() || undefined,
        reason: form.reason,
        additionalDetails: form.additionalDetails.trim() || undefined,
        confirmed: true,
      });

      setSubmittedResult(
        response?.data || {
          referenceId: 'PENDING',
          status: 'PENDING',
          processingWindowDays: 30,
        },
      );
    } catch (err) {
      setError(
        normalizeApiError(err).message ||
          'Unable to submit your deletion request right now. Please try again shortly or contact your Hospital Administrator.',
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Box sx={{ minHeight: '100vh', bgcolor: colors.background }}>
      <AppBar
        position="sticky"
        elevation={0}
        sx={{
          bgcolor: 'rgba(255,255,255,0.92)',
          backdropFilter: 'blur(12px)',
          borderBottom: `1px solid ${colors.border}`,
        }}
      >
        <AppContainer maxWidth="lg">
          <Toolbar disableGutters sx={{ justifyContent: 'space-between', py: 0.75 }}>
            <Box
              component={RouterLink}
              to="/"
              sx={{
                display: 'flex',
                alignItems: 'center',
                gap: 1.25,
                textDecoration: 'none',
              }}
            >
              <Box
                sx={{
                  width: 36,
                  height: 36,
                  borderRadius: '10px',
                  bgcolor: colors.primary,
                  color: colors.primaryForeground,
                  display: 'grid',
                  placeItems: 'center',
                  fontWeight: 800,
                  fontSize: '1.1rem',
                }}
              >
                V
              </Box>
              <Box>
                <AppText
                  sx={{
                    fontWeight: 800,
                    fontSize: '0.95rem',
                    letterSpacing: '0.1em',
                    color: colors.foreground,
                    lineHeight: 1.1,
                  }}
                >
                  VARDAAN
                </AppText>
                <AppText
                  sx={{
                    fontSize: '0.7rem',
                    color: colors.secondaryText,
                  }}
                >
                  Hospital Workforce Platform
                </AppText>
              </Box>
            </Box>

            <Stack direction="row" spacing={1.25} alignItems="center" flexWrap="wrap" useFlexGap>
              <AppButton
                component={RouterLink}
                to="/"
                variant="text"
                size="small"
              >
                Home
              </AppButton>
              <AppButton
                component={RouterLink}
                to="/about"
                variant="text"
                size="small"
              >
                About Us
              </AppButton>
              <AppButton
                component={RouterLink}
                to="/privacy"
                variant="text"
                size="small"
              >
                Privacy Policy
              </AppButton>
              <AppButton
                component={RouterLink}
                to="/terms"
                variant="text"
                size="small"
              >
                Terms
              </AppButton>
              <AppButton
                component={RouterLink}
                to="/login"
                variant="outlined"
                size="small"
              >
                Sign In
              </AppButton>
            </Stack>
          </Toolbar>
        </AppContainer>
      </AppBar>

      <AppContainer maxWidth="lg" sx={{ py: { xs: 4, md: 6 } }}>
        <Stack spacing={4}>
          {/* Hero Header */}
          <Paper
            variant="outlined"
            sx={{
              p: { xs: 3, md: 4 },
              borderRadius: '16px',
              bgcolor: colors.card,
              borderColor: colors.border,
            }}
          >
            <Stack spacing={1.5}>
              <Stack direction="row" spacing={1.25} alignItems="center">
                <Box
                  sx={{
                    width: 40,
                    height: 40,
                    borderRadius: '10px',
                    bgcolor: colors.status.danger.light,
                    color: colors.status.danger.main,
                    display: 'grid',
                    placeItems: 'center',
                  }}
                >
                  <DeleteForeverRounded />
                </Box>
                <Box>
                  <AppText
                    variant="h4"
                    sx={{
                      fontWeight: 800,
                      color: colors.foreground,
                      fontSize: { xs: '1.5rem', md: '1.85rem' },
                    }}
                  >
                    Account & Data Deletion Request
                  </AppText>
                  <AppText variant="body2" sx={{ color: colors.secondaryText }}>
                    Vardaan Mobile & Web Workforce Platform
                  </AppText>
                </Box>
              </Stack>

              <AppText
                variant="body1"
                sx={{ color: colors.secondaryText, maxWidth: 820, lineHeight: 1.7 }}
              >
                User accounts in Vardaan are provisioned externally by authorized
                Hospital Administrators. If you hold a Vardaan account and wish to
                request deletion of your account and personal profile data, review
                our deletion policy below and submit a verified request.
              </AppText>
            </Stack>
          </Paper>

          {/* 4 Required Google Play Policy Sections */}
          <Grid container spacing={2.5}>
            {POLICY_SECTIONS.map((section) => {
              const IconComponent = section.icon;
              return (
                <Grid key={section.title} size={{ xs: 12, md: 6 }}>
                  <Paper
                    variant="outlined"
                    sx={{
                      p: 3,
                      height: '100%',
                      borderRadius: '16px',
                      bgcolor: colors.card,
                      borderColor: colors.border,
                    }}
                  >
                    <Stack spacing={1.75}>
                      <Stack direction="row" spacing={1.25} alignItems="center">
                        <Box
                          sx={{
                            width: 34,
                            height: 34,
                            borderRadius: '8px',
                            bgcolor: colors.lightBlueBg,
                            color: colors.strongBlue,
                            display: 'grid',
                            placeItems: 'center',
                            flexShrink: 0,
                          }}
                        >
                          <IconComponent fontSize="small" />
                        </Box>
                        <AppText
                          variant="h6"
                          sx={{
                            fontWeight: 700,
                            fontSize: '1.05rem',
                            color: colors.foreground,
                          }}
                        >
                          {section.title}
                        </AppText>
                      </Stack>

                      <Stack component="ul" spacing={1} sx={{ pl: 2.25, m: 0 }}>
                        {section.items.map((item) => (
                          <AppText
                            key={item}
                            component="li"
                            variant="body2"
                            sx={{ color: colors.secondaryText, lineHeight: 1.65 }}
                          >
                            {item}
                          </AppText>
                        ))}
                      </Stack>
                    </Stack>
                  </Paper>
                </Grid>
              );
            })}
          </Grid>

          {/* Working Request Form */}
          <Paper
            variant="outlined"
            sx={{
              p: { xs: 3, md: 4 },
              borderRadius: '16px',
              bgcolor: colors.card,
              borderColor: colors.border,
            }}
          >
            <Stack spacing={2.5}>
              <Box>
                <AppText
                  variant="h5"
                  sx={{ fontWeight: 700, color: colors.foreground }}
                >
                  Submit Account Deletion Request
                </AppText>
                <AppText
                  variant="body2"
                  sx={{ color: colors.secondaryText, mt: 0.5 }}
                >
                  Submit this form to register your deletion request. A confirmation
                  with your Reference ID will be sent to your email address.
                </AppText>
              </Box>

              <AppDivider />

              {submittedResult ? (
                <AppAlert
                  severity="success"
                  variant="outlined"
                  icon={<CheckCircleOutlineRounded />}
                  sx={{ alignItems: 'flex-start', py: 1.5 }}
                >
                  <Stack spacing={0.75}>
                    <AppText variant="subtitle2" sx={{ fontWeight: 700 }}>
                      Deletion Request Received
                    </AppText>
                    <AppText variant="body2">
                      <strong>Reference ID:</strong> {submittedResult.referenceId}
                    </AppText>
                    <AppText variant="body2">
                      <strong>Status:</strong> {submittedResult.status}
                    </AppText>
                    <AppText variant="body2">
                      We will verify your request within 3–5 business days and
                      complete account removal within up to{' '}
                      {submittedResult.processingWindowDays || 30} days.
                    </AppText>
                  </Stack>
                </AppAlert>
              ) : (
                <Box component="form" onSubmit={handleSubmit} noValidate>
                  <Stack spacing={2.5}>
                    {error && (
                      <AppAlert severity="error" variant="outlined">
                        {error}
                      </AppAlert>
                    )}

                    <Grid container spacing={2.5}>
                      <Grid size={{ xs: 12, md: 6 }}>
                        <AppInput
                          label="Full Name"
                          name="fullName"
                          value={form.fullName}
                          onChange={(e) =>
                            setForm((prev) => ({
                              ...prev,
                              fullName: e.target.value,
                            }))
                          }
                          placeholder="Enter your full name"
                          required
                        />
                      </Grid>
                      <Grid size={{ xs: 12, md: 6 }}>
                        <AppInput
                          label="Registered Email Address"
                          name="email"
                          type="email"
                          value={form.email}
                          onChange={(e) =>
                            setForm((prev) => ({
                              ...prev,
                              email: e.target.value,
                            }))
                          }
                          placeholder="name@hospital.org"
                          required
                        />
                      </Grid>
                      <Grid size={{ xs: 12, md: 6 }}>
                        <AppInput
                          label="Hospital Name or Employee ID (Optional)"
                          name="hospitalOrEmployeeId"
                          value={form.hospitalOrEmployeeId}
                          onChange={(e) =>
                            setForm((prev) => ({
                              ...prev,
                              hospitalOrEmployeeId: e.target.value,
                            }))
                          }
                          placeholder="e.g. Vardaan Care / EMP001"
                        />
                      </Grid>
                      <Grid size={{ xs: 12, md: 6 }}>
                        <AppSelect
                          label="Reason for Account Deletion"
                          name="reason"
                          value={form.reason}
                          options={DELETION_REASONS}
                          onChange={(e) =>
                            setForm((prev) => ({
                              ...prev,
                              reason: e.target.value,
                            }))
                          }
                        />
                      </Grid>
                      <Grid size={{ xs: 12 }}>
                        <AppInput
                          label="Additional Notes (Optional)"
                          name="additionalDetails"
                          multiline
                          rows={4}
                          value={form.additionalDetails}
                          onChange={(e) =>
                            setForm((prev) => ({
                              ...prev,
                              additionalDetails: e.target.value,
                            }))
                          }
                          placeholder="Provide any context that helps your hospital administrator verify your request..."
                        />
                      </Grid>
                    </Grid>

                    <AppCheckbox
                      checked={form.confirmed}
                      onChange={(e) =>
                        setForm((prev) => ({
                          ...prev,
                          confirmed: e.target.checked,
                        }))
                      }
                      label="I confirm that I am requesting permanent deletion of my Vardaan user account and personal profile data (subject to hospital employer regulatory retention)."
                      required
                    />

                    <Stack
                      direction={{ xs: 'column', sm: 'row' }}
                      spacing={1.5}
                      justifyContent="flex-end"
                    >
                      <AppButton
                        component={RouterLink}
                        to="/login"
                        variant="outlined"
                        disabled={submitting}
                      >
                        Back to Sign In
                      </AppButton>
                      <AppButton
                        type="submit"
                        variant="primary"
                        loading={submitting}
                      >
                        Submit Deletion Request
                      </AppButton>
                    </Stack>
                  </Stack>
                </Box>
              )}
            </Stack>
          </Paper>
        </Stack>
      </AppContainer>
    </Box>
  );
}
