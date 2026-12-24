import {
  GroupsRounded,
  InfoRounded,
  LocalHospitalRounded,
  PrivacyTipRounded,
  ScheduleRounded,
  SecurityRounded,
  SupportAgentRounded,
} from '@mui/icons-material';
import { PublicInfoPage } from '../../../components/features';
import { routes } from '../../../navigation/routes';

const ABOUT_HIGHLIGHTS = [
  { label: 'Platform Coverage', value: 'Web, Android & iOS' },
  { label: 'Core Focus', value: 'Hospital Workforce Ops' },
  { label: 'Tenant Model', value: 'Isolated Per Hospital' },
  { label: 'Support Desk', value: 'support@krince.in' },
];

const ABOUT_SECTIONS = [
  {
    icon: LocalHospitalRounded,
    title: '1. Who We Are',
    paragraphs: [
      'Vardaan is a dedicated Hospital Workforce Management platform developed by Krince for healthcare institutions, medical centers, and hospital HR teams across Web, Android, and iOS.',
      'Built specifically for multi-department clinical and administrative environments, Vardaan gives hospital leaders a single source of truth for workforce directory management, floor and room allocation, daily attendance, leave administration, and shift rostering.',
    ],
    bullets: [],
  },
  {
    icon: GroupsRounded,
    title: '2. Our Mission & Operational Purpose',
    paragraphs: [
      'Hospital teams operate around the clock across ICUs, wards, diagnostics, and support departments. Manual spreadsheets and disconnected chat threads introduce scheduling gaps and payroll errors.',
      'Our mission is to empower Hospital Administrators, HR coordinators, and frontline staff with fast, dependable tools that reduce administrative overhead so clinical teams can stay focused on patient care.',
    ],
    bullets: [],
  },
  {
    icon: ScheduleRounded,
    title: '3. Core Platform Capabilities',
    paragraphs: [
      'Every module in Vardaan is permission-controlled and tailored to real hospital workflows:',
    ],
    bullets: [
      'Hospital Structure & Positions: Organize floors, rooms/wards, designations, default module bundles, and roster eligibility policies.',
      'Employee Lifecycle & Onboarding: Invite staff via 48-hour SHA-256 token links, track joining and Last Working Day boundaries cleanly, and preserve historical audit logs.',
      'Attendance & Regularization: Support hospital-timezone check-ins/check-outs, overnight shift check-outs, leave-aware blocking, and multi-stage regularization approvals.',
      'Leave & Duty Rostering: Enforce server-authoritative full/half-day leave calculations, split same-day half-days, multi-shift non-overlapping duty rosters, and coworker privacy safeguards.',
    ],
  },
  {
    icon: SecurityRounded,
    title: '4. Multi-Tenant Security & Architecture',
    paragraphs: [
      'Every hospital operates within an isolated tenant boundary scoped by organization ID, user permissions, and module assignments.',
    ],
    bullets: [
      'Encrypted Transport & Credentials: HTTPS/TLS communication, bcrypt password hashing, revocable JWT logout tokens, and hardware-backed native secure token storage on mobile.',
      'Granular Access Control: Independent role, permission, and module governance enforced uniformly across backend APIs, web pages, and mobile screens.',
      'Decoupled Audit Integrity: Leave, attendance, and published duty rosters maintain immutable historical traceability while preventing privilege escalation and self-approval.',
    ],
  },
  {
    icon: SupportAgentRounded,
    title: '5. Organization Onboarding & Support',
    paragraphs: [
      'Vardaan accounts are provisioned by authorized Hospital Administrators. For organizational onboarding, platform assistance, privacy inquiries, or technical support, reach our team at support@krince.in.',
    ],
    bullets: [],
  },
];

export default function AboutUs() {
  return (
    <PublicInfoPage
      activePath={routes.public.about}
      cta={{
        title: 'Need details on how data is handled?',
        description:
          'Read our Privacy Policy and platform terms governing hospital workforce accounts.',
        label: 'View Privacy Policy',
        to: routes.public.privacy,
        icon: <PrivacyTipRounded />,
      }}
      heroIcon={InfoRounded}
      highlights={ABOUT_HIGHLIGHTS}
      intro="Learn about Vardaan, our mission in healthcare workforce operations, core scheduling and attendance capabilities, and the security standards protecting every hospital tenant."
      sections={ABOUT_SECTIONS}
      subtitle="Vardaan Hospital Workforce Platform • Developed by Krince"
      title="About Us"
    />
  );
}
