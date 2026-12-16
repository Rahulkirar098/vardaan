import { Link as RouterLink } from 'react-router-dom';
import {
  AppBar,
  Box,
  Container,
  Divider,
  Grid,
  Paper,
  Stack,
  Toolbar,
  Typography,
} from '@mui/material';
import {
  ChildCareRounded,
  ContactMailRounded,
  DeleteOutlineRounded,
  GavelRounded,
  LockRounded,
  PrivacyTipRounded,
  ShareRounded,
  StorageRounded,
} from '@mui/icons-material';
import { AppButton } from '../../components/common';
import { colors } from '../../theme/tokens';

const EFFECTIVE_DATE = 'December 16, 2026';

const PRIVACY_SECTIONS = [
  {
    icon: StorageRounded,
    title: '1. Information We Collect',
    paragraphs: [
      'Vardaan is a Hospital Workforce Management platform used by healthcare organizations across Android, iOS, and web browsers. Accounts are provisioned by authorized Hospital Administrators rather than public self-registration.',
    ],
    bullets: [
      'Account & Identity Information: Full name, registered work email address, phone number, employee code, job position/designation, employment joining and offboarding dates, and encrypted password credentials.',
      'Workforce Operations Data: Attendance check-in and check-out logs, working durations, attendance regularization requests, leave applications and approval records, duty roster shift assignments, and hospital floor/room references.',
      'Technical & Session Information: Encrypted authentication tokens stored securely on your device (Android Keystore / iOS Keychain) and standard server diagnostic logs (request timestamps and error codes) used to maintain reliability and security.',
      'Data We Do Not Collect: Vardaan does not access your device contacts, SMS, call logs, background continuous GPS location, advertising IDs, or personal media files for tracking or advertising purposes.',
    ],
  },
  {
    icon: LockRounded,
    title: '2. How We Use Your Data',
    paragraphs: [
      'Personal and workforce data is processed strictly to deliver hospital workforce operations requested by your organization:',
    ],
    bullets: [
      'Authenticate authorized staff members and enforce hospital-level access permissions and module controls.',
      'Manage daily attendance check-ins/outs, regularization workflows, leave requests, duty rosters, and shift schedules.',
      'Send essential operational notifications such as employee onboarding invitations, password reset instructions, and account deletion confirmations.',
      'Prevent unauthorized access, investigate security incidents, and maintain audit integrity.',
    ],
  },
  {
    icon: ShareRounded,
    title: '3. How Data Is Shared',
    paragraphs: [
      'We do not sell, rent, or trade your personal information to advertisers, data brokers, or unrelated third parties. Data is shared only with the following categories of parties:',
    ],
    bullets: [
      'Your Hospital / Employer Tenant: Authorized Hospital Administrators and HR managers within your own hospital organization can view and manage workforce records strictly isolated to that hospital.',
      'Trusted Infrastructure Providers: Cloud application hosting, managed database services, and transactional email delivery providers used strictly to host, secure, and operate Vardaan under confidentiality safeguards.',
      'Legal & Regulatory Authorities: Only when required to comply with applicable law, valid legal process, or public health and safety regulations.',
    ],
  },
  {
    icon: GavelRounded,
    title: '4. Data Security, Retention & Account Deletion',
    paragraphs: [
      'All communications between the Vardaan mobile app, web portal, and backend APIs use HTTPS/TLS encryption in transit. Passwords are hashed using bcrypt, authentication tokens are revocable upon logout, and mobile session credentials are stored in hardware-backed native secure storage.',
    ],
    bullets: [
      'Retention Period: Active user account profiles remain available while your hospital account is active. When a deletion request is verified, personal login credentials and profile preferences are deleted within up to 30 days.',
      'Employer Statutory Records: Historical employment, attendance, leave, and published duty roster records tied to your hospital organization may be anonymized or retained by your employer as required for payroll, tax, labor law, or clinical audit compliance.',
      'Request Deletion: You can submit an account deletion request at any time via our dedicated Account Deletion page.',
    ],
  },
  {
    icon: ChildCareRounded,
    title: "5. Children's Privacy",
    paragraphs: [
      'Vardaan is designed exclusively for adult healthcare and hospital workforce personnel (18 years and older). We do not knowingly collect, use, or solicit personal information from children under the age of 13 (or the applicable legal minimum age in your jurisdiction). If you believe information from a minor was mistakenly submitted, please contact us immediately so we can remove it.',
    ],
    bullets: [],
  },
  {
    icon: ContactMailRounded,
    title: '6. Changes & Contact Information',
    paragraphs: [
      'We may update this Privacy Policy from time to time to reflect operational, legal, or regulatory updates. Any changes will be posted on this page with an updated effective date.',
      'If you have questions about this Privacy Policy, your personal data, or hospital tenant access, please contact our privacy and support team at support@krince.in or coordinate with your Hospital Administrator.',
    ],
    bullets: [],
  },
];

export default function PrivacyPolicy() {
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
        <Container maxWidth="lg">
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
                <Typography
                  sx={{
                    fontWeight: 800,
                    fontSize: '0.95rem',
                    letterSpacing: '0.1em',
                    color: colors.foreground,
                    lineHeight: 1.1,
                  }}
                >
                  VARDAAN
                </Typography>
                <Typography
                  sx={{
                    fontSize: '0.7rem',
                    color: colors.secondaryText,
                  }}
                >
                  Hospital Workforce Platform
                </Typography>
              </Box>
            </Box>

            <Stack direction="row" spacing={1.25} alignItems="center">
              <AppButton component={RouterLink} to="/" variant="text" size="small">
                Home
              </AppButton>
              <AppButton
                component={RouterLink}
                to="/delete-account"
                variant="text"
                size="small"
              >
                Delete Account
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
        </Container>
      </AppBar>

      <Container maxWidth="lg" sx={{ py: { xs: 4, md: 6 } }}>
        <Stack spacing={3.5}>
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
              <Stack direction="row" spacing={1.5} alignItems="center">
                <Box
                  sx={{
                    width: 42,
                    height: 42,
                    borderRadius: '10px',
                    bgcolor: colors.lightBlueBg,
                    color: colors.strongBlue,
                    display: 'grid',
                    placeItems: 'center',
                    flexShrink: 0,
                  }}
                >
                  <PrivacyTipRounded />
                </Box>
                <Box>
                  <Typography
                    variant="h4"
                    sx={{
                      fontWeight: 800,
                      color: colors.foreground,
                      fontSize: { xs: '1.5rem', md: '1.9rem' },
                    }}
                  >
                    Privacy Policy
                  </Typography>
                  <Typography variant="body2" sx={{ color: colors.secondaryText }}>
                    Vardaan Mobile & Web Application • Effective Date:{' '}
                    {EFFECTIVE_DATE}
                  </Typography>
                </Box>
              </Stack>

              <Typography
                variant="body1"
                sx={{ color: colors.secondaryText, maxWidth: 860, lineHeight: 1.75 }}
              >
                This Privacy Policy explains how Vardaan (&ldquo;we&rdquo;,
                &ldquo;our&rdquo;, or &ldquo;us&rdquo;) collects, uses, protects,
                and shares user and device data when you use the Vardaan Android,
                iOS, and web workforce management applications.
              </Typography>
            </Stack>
          </Paper>

          <Grid container spacing={2.5}>
            {PRIVACY_SECTIONS.map((section) => {
              const IconComponent = section.icon;
              return (
                <Grid key={section.title} size={{ xs: 12 }}>
                  <Paper
                    variant="outlined"
                    sx={{
                      p: { xs: 2.5, md: 3.5 },
                      borderRadius: '16px',
                      bgcolor: colors.card,
                      borderColor: colors.border,
                    }}
                  >
                    <Stack spacing={1.5}>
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
                        <Typography
                          variant="h6"
                          sx={{
                            fontWeight: 700,
                            fontSize: '1.05rem',
                            color: colors.foreground,
                          }}
                        >
                          {section.title}
                        </Typography>
                      </Stack>

                      {section.paragraphs.map((p) => (
                        <Typography
                          key={p}
                          variant="body2"
                          sx={{ color: colors.secondaryText, lineHeight: 1.7 }}
                        >
                          {p}
                        </Typography>
                      ))}

                      {section.bullets.length > 0 && (
                        <Stack component="ul" spacing={1} sx={{ pl: 2.5, m: 0 }}>
                          {section.bullets.map((bullet) => (
                            <Typography
                              key={bullet}
                              component="li"
                              variant="body2"
                              sx={{ color: colors.secondaryText, lineHeight: 1.7 }}
                            >
                              {bullet}
                            </Typography>
                          ))}
                        </Stack>
                      )}
                    </Stack>
                  </Paper>
                </Grid>
              );
            })}
          </Grid>

          <Paper
            variant="outlined"
            sx={{
              p: 3,
              borderRadius: '16px',
              bgcolor: colors.card,
              borderColor: colors.border,
            }}
          >
            <Stack
              direction={{ xs: 'column', sm: 'row' }}
              justifyContent="space-between"
              alignItems={{ xs: 'flex-start', sm: 'center' }}
              spacing={2}
            >
              <Box>
                <Typography
                  variant="subtitle1"
                  sx={{ fontWeight: 700, color: colors.foreground }}
                >
                  Want to request account or personal data deletion?
                </Typography>
                <Typography variant="body2" sx={{ color: colors.secondaryText }}>
                  Submit a verified request on our Account Deletion portal.
                </Typography>
              </Box>
              <AppButton
                component={RouterLink}
                to="/delete-account"
                variant="primary"
                startIcon={<DeleteOutlineRounded />}
              >
                Account Deletion Request
              </AppButton>
            </Stack>
          </Paper>

          <Divider />

          <Stack
            direction={{ xs: 'column', sm: 'row' }}
            justifyContent="space-between"
            alignItems={{ xs: 'flex-start', sm: 'center' }}
            spacing={1.5}
          >
            <Typography variant="caption" sx={{ color: colors.secondaryText }}>
              © {new Date().getFullYear()} VARDAAN. All rights reserved.
            </Typography>
            <Stack direction="row" spacing={2}>
              <RouterLink
                to="/delete-account"
                style={{
                  color: colors.secondaryText,
                  fontSize: '0.8rem',
                  fontWeight: 600,
                  textDecoration: 'none',
                }}
              >
                Account Deletion
              </RouterLink>
              <RouterLink
                to="/login"
                style={{
                  color: colors.secondaryText,
                  fontSize: '0.8rem',
                  fontWeight: 600,
                  textDecoration: 'none',
                }}
              >
                Sign In
              </RouterLink>
            </Stack>
          </Stack>
        </Stack>
      </Container>
    </Box>
  );
}
