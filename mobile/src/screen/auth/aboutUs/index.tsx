import React from 'react';
import { Linking } from 'react-native';
import {
  Building2,
  CalendarClock,
  Headphones,
  Info,
  ShieldCheck,
  Users,
} from 'lucide-react-native';
import {
  PublicInfoScreen,
  type PublicInfoHighlight,
  type PublicInfoSection,
} from '../../../components/features';
import { goBackOrHome, navigate } from '../../../navigation/navigationRef';
import { routes } from '../../../navigation/routes';
import { useAppSelector } from '../../../redux';
import { PUBLIC_WEB_URLS } from '../../../services/api';

const ABOUT_HIGHLIGHTS: readonly PublicInfoHighlight[] = [
  { label: 'Platform Coverage', value: 'Web, Android & iOS' },
  { label: 'Core Focus', value: 'Hospital Workforce Ops' },
  { label: 'Tenant Model', value: 'Isolated Per Hospital' },
  { label: 'Support Desk', value: 'support@krince.in' },
];

const ABOUT_SECTIONS: readonly PublicInfoSection[] = [
  {
    icon: Building2,
    title: '1. Who We Are',
    paragraphs: [
      'Vardaan is a dedicated Hospital Workforce Management platform developed by Krince for healthcare institutions, medical centers, and hospital HR teams across Web, Android, and iOS.',
      'Built specifically for multi-department clinical and administrative environments, Vardaan gives hospital leaders a single source of truth for workforce directory management, floor and room allocation, daily attendance, leave administration, and shift rostering.',
    ],
  },
  {
    icon: Users,
    title: '2. Our Mission & Operational Purpose',
    paragraphs: [
      'Hospital teams operate around the clock across ICUs, wards, diagnostics, and support departments. Manual spreadsheets and disconnected chat threads introduce scheduling gaps and payroll errors.',
      'Our mission is to empower Hospital Administrators, HR coordinators, and frontline staff with fast, dependable tools that reduce administrative overhead so clinical teams can stay focused on patient care.',
    ],
  },
  {
    icon: CalendarClock,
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
    icon: ShieldCheck,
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
    icon: Headphones,
    title: '5. Organization Onboarding & Support',
    paragraphs: [
      'Vardaan accounts are provisioned by authorized Hospital Administrators. For organizational onboarding, platform assistance, privacy inquiries, or technical support, reach our team at support@krince.in.',
    ],
  },
];

function AboutUsScreen() {
  const isAuthenticated = useAppSelector(state =>
    Boolean(state.auth.user && state.auth.status === 'authenticated'),
  );

  return (
    <PublicInfoScreen
      cta={{
        buttonLabel: 'View Privacy Policy',
        description:
          'Read our Privacy Policy and platform terms governing hospital workforce accounts.',
        onPress: () => navigate(routes.public.privacyPolicy),
        testID: 'about-us-privacy-cta',
        title: 'Need details on how data is handled?',
      }}
      footerLinks={[
        {
          label: 'Privacy Policy',
          onPress: () => navigate(routes.public.privacyPolicy),
          testID: 'about-footer-privacy-link',
        },
        {
          label: 'Terms & Policies',
          onPress: () => navigate(routes.public.termsPolicy),
          testID: 'about-footer-terms-link',
        },
        {
          label: 'Account Deletion',
          onPress: () => {
            Linking.openURL(PUBLIC_WEB_URLS.deleteAccount).catch(() => {});
          },
          testID: 'about-footer-delete-link',
        },
      ]}
      heroIcon={Info}
      highlights={ABOUT_HIGHLIGHTS}
      intro="Learn about Vardaan, our mission in healthcare workforce operations, core scheduling and attendance capabilities, and the security standards protecting every hospital tenant."
      onBackPress={() => goBackOrHome(isAuthenticated)}
      sections={ABOUT_SECTIONS}
      subtitle="Vardaan Hospital Workforce Platform • Developed by Krince"
      testID="about-us-screen"
      title="About Us"
    />
  );
}

export default AboutUsScreen;
