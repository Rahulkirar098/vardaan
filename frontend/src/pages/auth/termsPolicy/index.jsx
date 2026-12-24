import {
  GavelRounded,
  PolicyRounded,
  RuleRounded,
  SecurityRounded,
  StorageRounded,
  UpdateRounded,
  VerifiedUserRounded,
} from '@mui/icons-material';
import { PublicInfoPage } from '../../../components/features';
import { routes } from '../../../navigation/routes';

const EFFECTIVE_DATE = 'December 24, 2026';

const TERMS_SECTIONS = [
  {
    icon: VerifiedUserRounded,
    title: '1. Platform Scope & Authorized Access',
    paragraphs: [
      'Vardaan provides workforce management tools—attendance tracking, leave workflows, employee records, hospital structure mapping, and duty rostering—for healthcare organizations and their authorized staff.',
    ],
    bullets: [
      'Organizational Provisioning: User accounts are provisioned by authorized Hospital Administrators for adult workforce members (18 years and older) performing employment or operational duties.',
      'Non-Clinical Boundary: Vardaan is an internal workforce administration system, not an Electronic Health Record (EHR) platform, clinical decision tool, or patient diagnosis system.',
    ],
  },
  {
    icon: SecurityRounded,
    title: '2. Account Security & Administrator Responsibilities',
    paragraphs: [
      'Maintaining accurate workforce access protects your hospital organization and fellow staff members.',
    ],
    bullets: [
      'Credential Care: Keep login credentials confidential, avoid sharing accounts across shift workers, and immediately report suspected unauthorized access to your Hospital Administrator.',
      'Lifecycle Hygiene: Hospital Administrators and HR managers are responsible for maintaining accurate position assignments, permission scopes, employment status updates, and Last Working Day (LWD) offboarding dates.',
    ],
  },
  {
    icon: RuleRounded,
    title: '3. Acceptable Use & Operational Integrity',
    paragraphs: [
      'By accessing the Vardaan web portal or mobile application, users agree to use platform workflows strictly for legitimate hospital operations:',
    ],
    bullets: [
      'Record authentic attendance check-ins, check-outs, regularizations, leave requests, and roster assignments.',
      'Do not attempt to bypass role or module access guards, inspect another hospital tenant, automate scraping, reverse-engineer APIs, or interfere with platform availability.',
      'Do not upload patient clinical files or unrelated sensitive third-party content into general workforce note or reason fields.',
    ],
  },
  {
    icon: StorageRounded,
    title: '4. Tenant Ownership, Retention & Availability',
    paragraphs: [
      'Each participating Hospital Organization retains ownership and governance responsibility for its workforce configuration and operational logs.',
    ],
    bullets: [
      'Workforce Audit Logs: Historical attendance, leave approvals, and published rosters may be preserved or anonymized as required by your employer for payroll, labor compliance, and hospital audit requirements.',
      'Service Reliability: Scheduled maintenance and security updates are performed to maintain operational continuity across web, Android, and iOS clients.',
    ],
  },
  {
    icon: UpdateRounded,
    title: '5. Policy Updates, Suspension & Contact',
    paragraphs: [
      'Hospital Administrators may suspend or deactivate workforce access immediately upon offboarding or policy breach. We may revise these Terms & Policies periodically and will post updated effective dates on this page.',
      'Questions regarding platform terms, acceptable use, or compliance can be directed to support@krince.in or your Hospital Administrator.',
    ],
    bullets: [],
  },
];

export default function TermsPolicy() {
  return (
    <PublicInfoPage
      activePath={routes.public.terms}
      cta={{
        title: 'Have questions about personal data rights?',
        description:
          'Review how Vardaan protects workforce data in our Privacy Policy.',
        label: 'Privacy Policy',
        to: routes.public.privacy,
        icon: <GavelRounded />,
      }}
      heroIcon={PolicyRounded}
      intro="These Terms & Policies govern authorized use of the Vardaan web, Android, and iOS hospital workforce management applications."
      sections={TERMS_SECTIONS}
      subtitle={`Vardaan Mobile & Web Application • Effective Date: ${EFFECTIVE_DATE}`}
      title="Terms & Policies"
    />
  );
}
