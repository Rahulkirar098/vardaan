import React from 'react';
import { Modal, ScrollView, StatusBar, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import {
  Activity,
  ArrowRight,
  Calendar,
  Check,
  Clock,
  Copy,
  Edit3,
  FileText,
  HelpCircle,
  Inbox,
  Lock,
  Mail,
  MoreVertical,
  Phone,
  Plus,
  Share2,
  ShieldCheck,
  Trash2,
  User,
  Users,
} from 'lucide-react-native';
import {
  AppAccordion,
  AppActionSheet,
  AppAvatar,
  AppBadge,
  AppBottomSheet,
  AppButton,
  AppCard,
  AppCheckbox,
  AppChip,
  AppContainer,
  AppDataTable,
  AppDatePicker,
  AppDateRangePicker,
  AppDivider,
  AppEmptyState,
  AppErrorState,
  AppFilePicker,
  AppHeader,
  AppIcon,
  AppIconButton,
  AppImagePicker,
  AppInput,
  AppListItem,
  AppLoader,
  AppMenu,
  AppModal,
  AppOtpInput,
  AppPagination,
  AppPhoneInput,
  AppProgress,
  AppRadio,
  AppRadioGroup,
  AppSearchInput,
  AppSelect,
  AppSkeleton,
  AppStatCard,
  AppStepper,
  AppSwitch,
  AppTabs,
  AppText,
  AppTimeline,
  AppToast,
  AppTooltip,
  type AppActionSheetItem,
  type AppBadgeVariant,
  type AppButtonVariant,
  type AppCardVariant,
  type AppChipColor,
  type AppDataTableColumn,
  type AppDateRange,
  type AppIconButtonVariant,
  type AppInputRef,
  type AppMenuItem,
  type AppPickedFile,
  type AppPickedImage,
  type AppSelectOption,
  type AppStepItem,
  type AppTabItem,
  type AppTextVariant,
  type AppTextWeight,
  type AppTimelineItem,
  type AppToastType,
} from '../../../components/common';
import { AuthLayout } from '../../../layout';
import { colors, type ColorToken } from '../../../theme';
import styles from './styles';

const TEXT_VARIANTS: AppTextVariant[] = [
  'h1',
  'h2',
  'h3',
  'body',
  'bodySmall',
  'caption',
  'label',
];

const TEXT_COLORS: { token: ColorToken; label: string }[] = [
  { token: 'textPrimary', label: 'textPrimary' },
  { token: 'textSecondary', label: 'textSecondary' },
  { token: 'primary', label: 'primary' },
  { token: 'success', label: 'success' },
  { token: 'warning', label: 'warning' },
  { token: 'error', label: 'error' },
  { token: 'info', label: 'info' },
  { token: 'textDisabled', label: 'textDisabled' },
];

const TEXT_WEIGHTS: AppTextWeight[] = [
  'regular',
  'medium',
  'semibold',
  'bold',
];

const BUTTON_VARIANTS: AppButtonVariant[] = [
  'primary',
  'secondary',
  'outline',
  'text',
  'danger',
];

const CARD_VARIANTS: AppCardVariant[] = [
  'default',
  'outlined',
  'elevated',
  'filled',
];

const BADGE_VARIANTS: AppBadgeVariant[] = [
  'success',
  'error',
  'warning',
  'info',
  'neutral',
];

const TOAST_TYPES: AppToastType[] = ['success', 'error', 'warning', 'info'];

const SELECT_OPTIONS: AppSelectOption[] = [
  { label: 'General Medicine', value: 'general' },
  { label: 'Emergency & Trauma Care', value: 'emergency' },
  { label: 'Intensive Care Unit (Long Label Preview)', value: 'icu' },
  { label: 'Pediatrics (Unavailable)', value: 'pediatrics', disabled: true },
];

const DATE_MIN = new Date(2026, 11, 1);
const DATE_MAX = new Date(2026, 11, 20);

interface SampleDirectoryRow {
  id: string;
  name: string;
  role: string;
  unit: string;
  status: 'Active' | 'On Leave' | 'Pending';
}

const SAMPLE_TABLE_DATA: SampleDirectoryRow[] = [
  {
    id: 'row-1',
    name: 'Ananya Sharma',
    role: 'Coordinator',
    unit: 'Unit A',
    status: 'Active',
  },
  {
    id: 'row-2',
    name: 'Rohan Verma',
    role: 'Specialist',
    unit: 'Unit B',
    status: 'On Leave',
  },
  {
    id: 'row-3',
    name: 'Meera Nair',
    role: 'Lead Reviewer',
    unit: 'Unit C',
    status: 'Pending',
  },
];

const TABLE_STATUS_BADGE_MAP: Record<
  SampleDirectoryRow['status'],
  AppBadgeVariant
> = {
  Active: 'success',
  'On Leave': 'warning',
  Pending: 'info',
};

const SAMPLE_TABLE_COLUMNS: AppDataTableColumn<SampleDirectoryRow>[] = [
  { key: 'name', title: 'Member', flex: 1.4 },
  { key: 'role', title: 'Role', width: 120 },
  { key: 'unit', title: 'Unit', width: 90, align: 'center' },
  {
    key: 'status',
    title: 'Status',
    width: 110,
    align: 'right',
    renderCell: row => (
      <AppBadge
        label={row.status}
        variant={TABLE_STATUS_BADGE_MAP[row.status]}
        showDot
      />
    ),
  },
];

const SHOWCASE_TABS: AppTabItem[] = [
  { label: 'Overview', value: 'overview', badge: 4 },
  { label: 'Schedule', value: 'schedule' },
  { label: 'Activity', value: 'activity', badge: 'New' },
  { label: 'Archived', value: 'archived', disabled: true },
];

const SAMPLE_TIMELINE_ITEMS: AppTimelineItem[] = [
  {
    id: 'tl-1',
    title: 'Profile verified',
    description: 'Mandatory credentials and onboarding checklist completed.',
    timestamp: '09:00 AM',
    status: 'completed',
    icon: Check,
  },
  {
    id: 'tl-2',
    title: 'Unit allocation updated',
    description: 'Assigned to Unit A morning coverage group.',
    timestamp: '11:30 AM',
    status: 'active',
    icon: Activity,
  },
  {
    id: 'tl-3',
    title: 'Compliance review scheduled',
    description: 'Awaiting periodic verification sign-off.',
    timestamp: '04:00 PM',
    status: 'pending',
    icon: Clock,
  },
];

const SHOWCASE_STEPS: AppStepItem[] = [
  { id: 'step-1', label: 'Details', description: 'Basic info' },
  { id: 'step-2', label: 'Review', description: 'Verify inputs' },
  { id: 'step-3', label: 'Confirm', description: 'Final check' },
  { id: 'step-4', label: 'Locked', description: 'Unavailable', disabled: true },
];

const MENU_ITEMS: AppMenuItem[] = [
  { id: 'edit', label: 'Edit Item', icon: Edit3 },
  { id: 'duplicate', label: 'Duplicate Entry', icon: Copy },
  { id: 'disabled', label: 'Export (Disabled)', icon: Share2, disabled: true },
  { id: 'delete', label: 'Remove Item', icon: Trash2, destructive: true },
];

const ACTION_SHEET_ITEMS: AppActionSheetItem[] = [
  { id: 'share', label: 'Share Summary', icon: Share2 },
  { id: 'copy', label: 'Copy Reference', icon: Copy },
  {
    id: 'locked',
    label: 'Restricted Option (Disabled)',
    icon: Lock,
    disabled: true,
  },
  {
    id: 'remove',
    label: 'Discard Draft',
    icon: Trash2,
    destructive: true,
  },
];

const SHEET_SAMPLE_ITEMS = Array.from({ length: 12 }, (_, index) => ({
  id: `sheet-row-${index + 1}`,
  label: `Scrollable item #${index + 1}`,
  detail: 'Sample overlay list entry to demonstrate sheet scrollability.',
}));

const ICON_BUTTON_VARIANTS: AppIconButtonVariant[] = [
  'primary',
  'secondary',
  'outline',
  'ghost',
  'danger',
];

const CHIP_COLORS: AppChipColor[] = [
  'primary',
  'success',
  'error',
  'warning',
  'info',
  'neutral',
];

const SAMPLE_FILES: AppPickedFile[] = [
  {
    id: 'sample-pdf',
    name: 'summary-report.pdf',
    mimeType: 'application/pdf',
    sizeBytes: 245760,
  },
  {
    id: 'sample-png',
    name: 'badge-scan.png',
    mimeType: 'image/png',
    sizeBytes: 128400,
  },
];

const SAMPLE_IMAGE: AppPickedImage = {
  uri: 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAQAAAAECAIAAAAmkwkpAAAADklEQVQI12NgQAP///8DABXSAf3z8Y5xAAAAAElFTkSuQmCC',
  fileName: 'profile-preview.png',
  mimeType: 'image/png',
  fileSizeBytes: 98400,
  width: 640,
  height: 480,
};

function AppComponentsScreen() {
  const [pressCount, setPressCount] = React.useState(0);
  const [lastAction, setLastAction] = React.useState('No button pressed yet');
  const [isLoadingDemo, setIsLoadingDemo] = React.useState(false);
  const [layoutAction, setLayoutAction] = React.useState('No layout action yet');

  const [isCheckedDemo, setIsCheckedDemo] = React.useState(true);
  const [isUncheckedDemo, setIsUncheckedDemo] = React.useState(false);
  const [radioValue, setRadioValue] = React.useState('day');
  const [switchEnabled, setSwitchEnabled] = React.useState(true);
  const [selectedOption, setSelectedOption] = React.useState<string | null>(
    'general',
  );
  const [selectedDate, setSelectedDate] = React.useState<Date | null>(
    new Date(2026, 11, 5),
  );
  const [searchQuery, setSearchQuery] = React.useState('ICU');
  const [isSearchLoading, setIsSearchLoading] = React.useState(false);

  const [feedbackStatus, setFeedbackStatus] = React.useState(
    'No feedback action yet',
  );
  const [retryCount, setRetryCount] = React.useState(0);
  const [toastPreview, setToastPreview] = React.useState<{
    type: AppToastType;
    title: string;
    message: string;
  } | null>({
    type: 'info',
    title: 'Info Notification',
    message: 'Tap a variant button above to preview each toast style.',
  });

  const [textValue, setTextValue] = React.useState('Ward 3B');
  const [emailValue, setEmailValue] = React.useState('nurse@vardaan.org');
  const [passwordValue, setPasswordValue] = React.useState('Shift@2026');
  const [numberValue, setNumberValue] = React.useState('12');
  const [phoneValue, setPhoneValue] = React.useState('9876543210');
  const [errorDemoValue, setErrorDemoValue] = React.useState('');
  const [isTextFocused, setIsTextFocused] = React.useState(false);

  const [activeTab, setActiveTab] = React.useState('overview');
  const [pillTab, setPillTab] = React.useState('overview');
  const [tableMode, setTableMode] = React.useState<'data' | 'loading' | 'empty'>(
    'data',
  );
  const [dataDisplayStatus, setDataDisplayStatus] = React.useState(
    'No data display interaction yet',
  );
  const [accordionExpanded, setAccordionExpanded] = React.useState(true);

  const [interactionStatus, setInteractionStatus] = React.useState(
    'No overlay interaction yet',
  );
  const [isModalVisible, setIsModalVisible] = React.useState(false);
  const [closeModalOnBackdrop, setCloseModalOnBackdrop] = React.useState(true);
  const [isBottomSheetVisible, setIsBottomSheetVisible] = React.useState(false);
  const [isActionSheetVisible, setIsActionSheetVisible] = React.useState(false);
  const [isMenuVisible, setIsMenuVisible] = React.useState(false);
  const [currentStep, setCurrentStep] = React.useState(1);
  const [currentPage, setCurrentPage] = React.useState(3);

  const [specializedStatus, setSpecializedStatus] = React.useState(
    'No specialized input interaction yet',
  );
  const [selectedChips, setSelectedChips] = React.useState<string[]>([
    'Morning',
  ]);
  const [removableChips, setRemovableChips] = React.useState<string[]>([
    'Urgent',
    'Verified',
    'Remote',
  ]);
  const [phoneCountryCode, setPhoneCountryCode] = React.useState('IN');
  const [phoneNumber, setPhoneNumber] = React.useState('9876543210');
  const [otpValue, setOtpValue] = React.useState('12');
  const [otpSecure, setOtpSecure] = React.useState(false);
  const [dateRange, setDateRange] = React.useState<AppDateRange | null>({
    startDate: new Date(2026, 11, 4),
    endDate: new Date(2026, 11, 10),
  });
  const [pickedFiles, setPickedFiles] = React.useState<AppPickedFile[]>([
    SAMPLE_FILES[0],
  ]);
  const [pickedImage, setPickedImage] = React.useState<AppPickedImage | null>(
    SAMPLE_IMAGE,
  );
  const [isAuthLayoutPreviewVisible, setIsAuthLayoutPreviewVisible] =
    React.useState(false);

  const focusDemoRef = React.useRef<AppInputRef>(null);

  const handleButtonPress = (actionLabel: string) => {
    setPressCount(prev => prev + 1);
    setLastAction(actionLabel);
  };

  const handleToggleLoading = () => {
    setIsLoadingDemo(prev => !prev);
  };

  const handleFocusInput = () => {
    focusDemoRef.current?.focus();
    setIsTextFocused(true);
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar barStyle="dark-content" />
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.header}>
          <AppText variant="h1" color="textPrimary">
            UI Components Showcase
          </AppText>
          <AppText variant="bodySmall" color="textSecondary">
            Development gallery for VARDAAN foundation primitives: AppText,
            AppButton, and AppInput.
          </AppText>
        </View>

        {/* Section 1: AppText */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <AppText variant="h2" color="primaryDark">
              AppText
            </AppText>
            <AppText variant="bodySmall" color="textSecondary">
              Typography scale, semantic colors, font weights, and alignment
              options.
            </AppText>
          </View>

          <View style={styles.subsection}>
            <AppText variant="label" color="textSecondary">
              Variants
            </AppText>
            <View style={styles.stackGap}>
              {TEXT_VARIANTS.map(variant => (
                <AppText key={variant} variant={variant}>
                  {`${variant} — Vardaan Workforce`}
                </AppText>
              ))}
            </View>
          </View>

          <View style={styles.subsection}>
            <AppText variant="label" color="textSecondary">
              Semantic Colors
            </AppText>
            <View style={styles.rowWrap}>
              {TEXT_COLORS.map(({ token, label }) => (
                <AppText key={token} variant="bodySmall" color={token}>
                  {label}
                </AppText>
              ))}
            </View>
          </View>

          <View style={styles.subsection}>
            <AppText variant="label" color="textSecondary">
              Font Weights
            </AppText>
            <View style={styles.rowWrap}>
              {TEXT_WEIGHTS.map(weight => (
                <AppText key={weight} variant="bodySmall" weight={weight}>
                  {weight}
                </AppText>
              ))}
            </View>
          </View>

          <View style={styles.subsection}>
            <AppText variant="label" color="textSecondary">
              Text Alignment
            </AppText>
            <View style={styles.alignmentBox}>
              <AppText variant="bodySmall" align="left">
                Left aligned text
              </AppText>
              <AppText variant="bodySmall" align="center">
                Center aligned text
              </AppText>
              <AppText variant="bodySmall" align="right">
                Right aligned text
              </AppText>
            </View>
          </View>
        </View>

        {/* Section 2: AppButton */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <AppText variant="h2" color="primaryDark">
              AppButton
            </AppText>
            <AppText variant="bodySmall" color="textSecondary">
              Interactive variants, sizes, icon slots, disabled, loading, and
              full-width states.
            </AppText>
          </View>

          <View style={styles.statusBanner}>
            <AppText variant="caption" color="primaryDark" testID="button-status">
              {`Presses: ${pressCount} | Last: ${lastAction}`}
            </AppText>
          </View>

          <View style={styles.subsection}>
            <AppText variant="label" color="textSecondary">
              Variants
            </AppText>
            <View style={styles.rowWrap}>
              {BUTTON_VARIANTS.map(variant => (
                <AppButton
                  key={variant}
                  title={variant}
                  variant={variant}
                  testID={`btn-variant-${variant}`}
                  onPress={() => handleButtonPress(`Variant: ${variant}`)}
                />
              ))}
            </View>
          </View>

          <View style={styles.subsection}>
            <AppText variant="label" color="textSecondary">
              Sizes
            </AppText>
            <View style={styles.rowWrap}>
              <AppButton
                title="Small"
                size="small"
                onPress={() => handleButtonPress('Size: small')}
              />
              <AppButton
                title="Medium"
                size="medium"
                onPress={() => handleButtonPress('Size: medium')}
              />
              <AppButton
                title="Large"
                size="large"
                onPress={() => handleButtonPress('Size: large')}
              />
            </View>
          </View>

          <View style={styles.subsection}>
            <AppText variant="label" color="textSecondary">
              Icons & States
            </AppText>
            <View style={styles.rowWrap}>
              <AppButton
                title="Add Shift"
                leftIcon={<AppIcon icon={Plus} size="sm" color={colors.white} />}
                onPress={() => handleButtonPress('Left icon')}
              />
              <AppButton
                title="Continue"
                variant="outline"
                rightIcon={
                  <AppIcon icon={ArrowRight} size="sm" color={colors.primary} />
                }
                onPress={() => handleButtonPress('Right icon')}
              />
              <AppButton
                title="Delete"
                variant="danger"
                leftIcon={
                  <AppIcon icon={Trash2} size="sm" color={colors.white} />
                }
                onPress={() => handleButtonPress('Danger icon')}
              />
              <AppButton
                title="Disabled"
                disabled
                testID="btn-disabled"
                onPress={() => handleButtonPress('Should not fire')}
              />
              <AppButton
                title={isLoadingDemo ? 'Loading...' : 'Toggle Loading'}
                loading={isLoadingDemo}
                testID="btn-loading-demo"
                onPress={() => handleButtonPress('Loading demo')}
              />
              <AppButton
                title={isLoadingDemo ? 'Stop Loading' : 'Start Loading'}
                variant="secondary"
                size="small"
                testID="btn-toggle-loading"
                onPress={handleToggleLoading}
              />
            </View>
          </View>

          <View style={styles.subsection}>
            <AppText variant="label" color="textSecondary">
              Full Width
            </AppText>
            <AppButton
              title="Confirm Roster Schedule"
              fullWidth
              leftIcon={<AppIcon icon={Check} size="sm" color={colors.white} />}
              onPress={() => handleButtonPress('Full width')}
            />
          </View>
        </View>

        {/* Section 3: AppInput */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <AppText variant="h2" color="primaryDark">
              AppInput
            </AppText>
            <AppText variant="bodySmall" color="textSecondary">
              Controlled inputs with keyboard presets, focus/error/disabled
              states, helper text, and password visibility toggle.
            </AppText>
          </View>

          <View style={styles.stackGap}>
            <View style={styles.rowWrap}>
              <AppButton
                title="Focus Text Input"
                size="small"
                variant="outline"
                testID="btn-focus-input"
                onPress={handleFocusInput}
              />
              <AppText variant="caption" color="textSecondary" testID="focus-status">
                {`Text input focused: ${isTextFocused ? 'Yes' : 'No'}`}
              </AppText>
            </View>

            <AppInput
              ref={focusDemoRef}
              label="Department (Text)"
              type="text"
              required
              value={textValue}
              onChangeText={setTextValue}
              placeholder="Enter department"
              helperText="Required field with focus state tracking"
              leftIcon={<AppIcon icon={User} size="md" color={colors.textSecondary} />}
              onFocus={() => setIsTextFocused(true)}
              onBlur={() => setIsTextFocused(false)}
              testID="input-text"
            />

            <AppInput
              label="Work Email"
              type="email"
              required
              value={emailValue}
              onChangeText={setEmailValue}
              placeholder="name@hospital.org"
              helperText="Uses email-address keyboard and lowercase input"
              leftIcon={<AppIcon icon={Mail} size="md" color={colors.textSecondary} />}
              testID="input-email"
            />

            <AppInput
              label="Password"
              type="password"
              required
              value={passwordValue}
              onChangeText={setPasswordValue}
              placeholder="Enter password"
              helperText="Tap the eye icon to toggle password visibility"
              leftIcon={<AppIcon icon={Lock} size="md" color={colors.textSecondary} />}
              testID="input-password"
            />

            <AppInput
              label="Shift Count (Number)"
              type="number"
              value={numberValue}
              onChangeText={setNumberValue}
              placeholder="0"
              maxLength={3}
              helperText="Uses numeric keyboard (max 3 digits)"
              testID="input-number"
            />

            <AppInput
              label="Emergency Contact (Phone)"
              type="phone"
              value={phoneValue}
              onChangeText={setPhoneValue}
              placeholder="Enter phone number"
              leftIcon={<AppIcon icon={Phone} size="md" color={colors.textSecondary} />}
              testID="input-phone"
            />

            <AppInput
              label="Validation Error State"
              type="text"
              required
              value={errorDemoValue}
              onChangeText={setErrorDemoValue}
              placeholder="Leave empty to preview error"
              error={
                errorDemoValue.trim().length === 0
                  ? 'Shift reason is required'
                  : undefined
              }
              helperText="Helper text appears once error clears"
              testID="input-error"
            />

            <AppInput
              label="Disabled Input"
              type="text"
              value="EMP-0042 (Read-only)"
              onChangeText={() => {}}
              disabled
              helperText="Editing and interactions are disabled"
              testID="input-disabled"
            />
          </View>
        </View>

        {/* Section 4: Layout Components */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <AppText variant="h2" color="primaryDark">
              04 – Layout Components
            </AppText>
            <AppText variant="bodySmall" color="textSecondary">
              AppContainer, AppCard, AppHeader, and AppDivider building blocks.
            </AppText>
          </View>

          <View style={styles.statusBanner}>
            <AppText variant="caption" color="primaryDark" testID="layout-status">
              {layoutAction}
            </AppText>
          </View>

          <View style={styles.subsection}>
            <AppText variant="label" color="textSecondary">
              AppContainer
            </AppText>
            <View style={styles.layoutPreviewBox}>
              <AppContainer
                safeArea={false}
                padding="md"
                backgroundColor="surfaceGreen"
                style={styles.containerPreview}
                testID="showcase-container"
              >
                <AppText variant="bodySmall" color="primaryDark">
                  AppContainer (View mode, theme padding & surfaceGreen)
                </AppText>
              </AppContainer>
            </View>
          </View>

          <View style={styles.subsection}>
            <AppText variant="label" color="textSecondary">
              AppCard Variants
            </AppText>
            <View style={styles.stackGap}>
              {CARD_VARIANTS.map(variant => (
                <AppCard
                  key={variant}
                  variant={variant}
                  testID={`card-variant-${variant}`}
                >
                  <AppText variant="label">{`variant="${variant}"`}</AppText>
                  <AppText variant="caption" color="textSecondary">
                    Reusable content surface using centralized theme tokens.
                  </AppText>
                </AppCard>
              ))}
              <AppCard
                variant="outlined"
                testID="card-interactive"
                onPress={() => setLayoutAction('Interactive card pressed')}
              >
                <AppText variant="label" color="primary">
                  Interactive Card (Tap me)
                </AppText>
                <AppText variant="caption" color="textSecondary">
                  Uses Pressable only when onPress is provided.
                </AppText>
              </AppCard>
              <AppCard
                variant="default"
                disabled
                testID="card-disabled"
                onPress={() => setLayoutAction('Should not fire')}
              >
                <AppText variant="label" color="textDisabled">
                  Disabled Card
                </AppText>
                <AppText variant="caption" color="textDisabled">
                  Press interaction is disabled.
                </AppText>
              </AppCard>
            </View>
          </View>

          <View style={styles.subsection}>
            <AppText variant="label" color="textSecondary">
              AppHeader
            </AppText>
            <View style={styles.layoutPreviewBox}>
              <AppHeader
                title="Without Back Button"
                subtitle="Left-aligned header with subtitle"
                testID="header-no-back"
              />
              <AppDivider />
              <AppHeader
                title="With Back Button & Long Screen Title Preview"
                subtitle="Centered title truncates cleanly"
                showBackButton
                titleAlignment="center"
                onBackPress={() => setLayoutAction('Header back pressed')}
                rightElement={
                  <AppIcon
                    icon={MoreVertical}
                    size="md"
                    color={colors.textSecondary}
                    accessibilityLabel="More options"
                  />
                }
                testID="header-with-back"
              />
            </View>
          </View>

          <View style={styles.subsection}>
            <AppText variant="label" color="textSecondary">
              AppDivider
            </AppText>
            <View style={styles.stackGap}>
              <AppText variant="caption" color="textSecondary">
                Horizontal (default & custom thickness/color)
              </AppText>
              <AppDivider spacing="xs" testID="divider-horizontal" />
              <AppDivider
                thickness={2}
                color="primaryLight"
                spacing="xs"
                testID="divider-horizontal-custom"
              />
              <AppText variant="caption" color="textSecondary">
                Vertical
              </AppText>
              <View style={styles.verticalDividerRow}>
                <AppText variant="bodySmall">Item A</AppText>
                <AppDivider
                  orientation="vertical"
                  spacing="md"
                  testID="divider-vertical"
                />
                <AppText variant="bodySmall">Item B</AppText>
                <AppDivider orientation="vertical" spacing="md" />
                <AppText variant="bodySmall">Item C</AppText>
              </View>
            </View>
          </View>
        </View>

        {/* Section 5: Form Components */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <AppText variant="h2" color="primaryDark">
              05 – Form Components
            </AppText>
            <AppText variant="bodySmall" color="textSecondary">
              AppCheckbox, AppRadio, AppSwitch, AppSelect, AppDatePicker, and
              AppSearchInput.
            </AppText>
          </View>

          <View style={styles.subsection}>
            <AppText variant="label" color="textSecondary">
              AppCheckbox
            </AppText>
            <View style={styles.stackGap}>
              <AppCheckbox
                checked={isCheckedDemo}
                onChange={setIsCheckedDemo}
                label="Checked checkbox"
                description="Controlled selection state"
                testID="showcase-checkbox-checked"
              />
              <AppCheckbox
                checked={isUncheckedDemo}
                onChange={setIsUncheckedDemo}
                label="Unchecked checkbox"
                description="Tap to toggle state"
                testID="showcase-checkbox-unchecked"
              />
            </View>
          </View>

          <AppDivider />

          <View style={styles.subsection}>
            <AppText variant="label" color="textSecondary">
              AppRadio
            </AppText>
            <AppRadioGroup
              value={radioValue}
              onChange={setRadioValue}
              testID="showcase-radio-group"
            >
              <AppRadio
                value="day"
                label="Day Option"
                description="08:00 – 16:00"
                testID="showcase-radio-day"
              />
              <AppRadio
                value="evening"
                label="Evening Option"
                description="16:00 – 00:00"
                testID="showcase-radio-evening"
              />
              <AppRadio
                value="night"
                label="Night Option (Disabled)"
                disabled
                testID="showcase-radio-night"
              />
            </AppRadioGroup>
          </View>

          <AppDivider />

          <View style={styles.subsection}>
            <AppText variant="label" color="textSecondary">
              AppSwitch
            </AppText>
            <View style={styles.stackGap}>
              <AppSwitch
                value={switchEnabled}
                onValueChange={setSwitchEnabled}
                label="Notifications Enabled"
                description="Interactive controlled switch"
                testID="showcase-switch-enabled"
              />
              <AppSwitch
                value={false}
                disabled
                label="Disabled Switch"
                description="Cannot be toggled"
                testID="showcase-switch-disabled"
              />
            </View>
          </View>

          <AppDivider />

          <View style={styles.subsection}>
            <AppText variant="label" color="textSecondary">
              AppSelect (Searchable & Clearable)
            </AppText>
            <AppSelect
              label="Option Selector"
              value={selectedOption}
              onChange={setSelectedOption}
              options={SELECT_OPTIONS}
              placeholder="Choose an option"
              searchable
              clearable
              helperText="Supports search filtering, disabled items, and clear"
              testID="showcase-select"
            />
          </View>

          <AppDivider />

          <View style={styles.subsection}>
            <AppText variant="label" color="textSecondary">
              AppDatePicker (Min & Max Range)
            </AppText>
            <AppDatePicker
              label="Select Date"
              value={selectedDate}
              onChange={setSelectedDate}
              minimumDate={DATE_MIN}
              maximumDate={DATE_MAX}
              helperText="Allowed range: 01 Dec 2026 to 20 Dec 2026"
              testID="showcase-date-picker"
            />
          </View>

          <AppDivider />

          <View style={styles.subsection}>
            <AppText variant="label" color="textSecondary">
              AppSearchInput
            </AppText>
            <View style={styles.stackGap}>
              <AppSearchInput
                value={searchQuery}
                onChangeText={setSearchQuery}
                placeholder="Search items..."
                loading={isSearchLoading}
                onClear={() => setSearchQuery('')}
                testID="showcase-search-input"
              />
              <View style={styles.rowWrap}>
                <AppButton
                  title={isSearchLoading ? 'Stop Loading' : 'Simulate Loading'}
                  variant="secondary"
                  size="small"
                  testID="showcase-search-toggle-loading"
                  onPress={() => setIsSearchLoading(prev => !prev)}
                />
              </View>
            </View>
          </View>
        </View>

        {/* Section 6: Feedback & Status Components */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <AppText variant="h2" color="primaryDark">
              Section 06 – Feedback & Status Components
            </AppText>
            <AppText variant="bodySmall" color="textSecondary">
              AppLoader, AppSkeleton, AppEmptyState, AppErrorState, AppToast,
              AppBadge, and AppProgress.
            </AppText>
          </View>

          <View style={styles.statusBanner}>
            <AppText
              variant="caption"
              color="primaryDark"
              testID="feedback-status"
            >
              {`${feedbackStatus} | Retries: ${retryCount}`}
            </AppText>
          </View>

          <View style={styles.subsection}>
            <AppText variant="label" color="textSecondary">
              AppLoader
            </AppText>
            <View style={styles.rowWrap}>
              <AppLoader size="small" message="Small" testID="loader-small" />
              <AppLoader size="medium" message="Medium" testID="loader-medium" />
              <AppLoader size="large" message="Large" testID="loader-large" />
            </View>
          </View>

          <AppDivider />

          <View style={styles.subsection}>
            <AppText variant="label" color="textSecondary">
              AppSkeleton
            </AppText>
            <View style={styles.skeletonRow}>
              <AppSkeleton
                variant="circular"
                width={44}
                testID="skeleton-circle"
              />
              <View style={styles.skeletonLines}>
                <AppSkeleton
                  height={14}
                  width="70%"
                  testID="skeleton-title"
                />
                <AppSkeleton count={2} height={12} testID="skeleton-rows" />
              </View>
            </View>
          </View>

          <AppDivider />

          <View style={styles.subsection}>
            <AppText variant="label" color="textSecondary">
              AppBadge
            </AppText>
            <View style={styles.rowWrap}>
              {BADGE_VARIANTS.map(variant => (
                <AppBadge
                  key={variant}
                  label={variant}
                  variant={variant}
                  showDot
                  testID={`badge-${variant}`}
                />
              ))}
            </View>
          </View>

          <AppDivider />

          <View style={styles.subsection}>
            <AppText variant="label" color="textSecondary">
              AppProgress
            </AppText>
            <View style={styles.stackGap}>
              <AppProgress
                label="Upload Progress (25%)"
                value={25}
                showPercentage
                testID="progress-25"
              />
              <AppProgress
                label="Sync Progress (65%)"
                value={65}
                showPercentage
                testID="progress-65"
              />
              <AppProgress
                label="Completed (100%)"
                value={100}
                color="success"
                showPercentage
                testID="progress-100"
              />
              <AppProgress
                label="Processing (Indeterminate)"
                indeterminate
                testID="progress-indeterminate"
              />
            </View>
          </View>

          <AppDivider />

          <View style={styles.subsection}>
            <AppText variant="label" color="textSecondary">
              AppToast
            </AppText>
            <View style={styles.rowWrap}>
              {TOAST_TYPES.map(type => (
                <AppButton
                  key={type}
                  title={type}
                  size="small"
                  variant={type === 'error' ? 'danger' : 'outline'}
                  testID={`toast-trigger-${type}`}
                  onPress={() =>
                    setToastPreview({
                      type,
                      title: `${type.toUpperCase()} Toast`,
                      message: `Sample ${type} notification message.`,
                    })
                  }
                />
              ))}
            </View>
            {toastPreview ? (
              <AppToast
                visible
                type={toastPreview.type}
                title={toastPreview.title}
                message={toastPreview.message}
                duration={0}
                onDismiss={() => setToastPreview(null)}
                testID="showcase-toast"
              />
            ) : null}
          </View>

          <AppDivider />

          <View style={styles.subsection}>
            <AppText variant="label" color="textSecondary">
              AppEmptyState
            </AppText>
            <AppCard variant="outlined">
              <AppEmptyState
                icon={
                  <AppIcon icon={Inbox} size="xl" color={colors.primary} />
                }
                title="No records found"
                description="Records will appear here when available."
                testID="empty-state-basic"
              />
              <AppDivider />
              <AppEmptyState
                title="No items selected"
                description="Add an item to preview the action button."
                actionLabel="Add Item"
                onAction={() => setFeedbackStatus('Empty state action tapped')}
                testID="empty-state-action"
              />
            </AppCard>
          </View>

          <AppDivider />

          <View style={styles.subsection}>
            <AppText variant="label" color="textSecondary">
              AppErrorState
            </AppText>
            <AppCard variant="outlined">
              <AppErrorState
                title="Something went wrong"
                message="Please try again."
                onRetry={() => {
                  setRetryCount(prev => prev + 1);
                  setFeedbackStatus('Retry pressed');
                }}
                testID="showcase-error-state"
              />
            </AppCard>
          </View>
        </View>

        {/* SECTION 07: DATA DISPLAY COMPONENTS */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <AppText variant="h2" color="primaryDark">
              Section 07 – Data Display Components
            </AppText>
            <AppText variant="bodySmall" color="textSecondary">
              Avatars, list rows, summary metric cards, tabs, data tables,
              accordions, and chronological timelines built on VARDAAN theme
              tokens.
            </AppText>
          </View>

          <View style={styles.statusBanner}>
            <AppText
              variant="bodySmall"
              weight="medium"
              color="primaryDark"
              testID="data-display-status"
            >
              {dataDisplayStatus}
            </AppText>
          </View>

          <View style={styles.subsection}>
            <AppText variant="label" color="textSecondary">
              AppAvatar Sizes, Initials & Status Dots
            </AppText>
            <View style={styles.rowWrap}>
              <AppAvatar
                name="Ananya Sharma"
                size="small"
                status="online"
                testID="avatar-small"
              />
              <AppAvatar
                name="Rohan Verma"
                size="medium"
                status="away"
                testID="avatar-medium"
              />
              <AppAvatar
                initials="MN"
                size="large"
                status="busy"
                backgroundColor="surface"
                testID="avatar-large"
              />
              <AppAvatar
                source={{ uri: 'https://invalid.example.invalid/avatar.png' }}
                name="Kiran Patel"
                size="xlarge"
                status="offline"
                testID="avatar-xlarge"
              />
            </View>
          </View>

          <AppDivider />

          <View style={styles.subsection}>
            <AppText variant="label" color="textSecondary">
              AppStatCard Grid (Regular & Compact)
            </AppText>
            <View style={styles.statGrid}>
              <View style={styles.statGridItem}>
                <AppStatCard
                  label="Active Members"
                  value={128}
                  icon={Users}
                  trend="+6%"
                  trendDirection="up"
                  subtitle="Updated today"
                  onPress={() => setDataDisplayStatus('Active Members pressed')}
                  testID="stat-card-members"
                />
              </View>
              <View style={styles.statGridItem}>
                <AppStatCard
                  label="Pending Reviews"
                  value={14}
                  icon={Calendar}
                  trend="-2"
                  trendDirection="down"
                  accentColor="warning"
                  subtitle="Across 3 units"
                  onPress={() =>
                    setDataDisplayStatus('Pending Reviews pressed')
                  }
                  testID="stat-card-reviews"
                />
              </View>
            </View>
            <AppStatCard
              label="Compliance Score"
              value="98.4%"
              icon={ShieldCheck}
              trend="Steady"
              trendDirection="neutral"
              accentColor="info"
              variant="compact"
              testID="stat-card-compact"
            />
          </View>

          <AppDivider />

          <View style={styles.subsection}>
            <AppText variant="label" color="textSecondary">
              AppListItem
            </AppText>
            <AppCard variant="outlined" padding={0}>
              <AppListItem
                title="Ananya Sharma"
                subtitle="Unit Coordinator · Group A"
                avatar={{ name: 'Ananya Sharma', status: 'online' }}
                badge={{ label: 'On Duty', variant: 'success', showDot: true }}
                showChevron
                showDivider
                onPress={() =>
                  setDataDisplayStatus('List item pressed: Ananya Sharma')
                }
                testID="list-item-avatar"
              />
              <AppListItem
                title="Monthly Summary Report"
                subtitle="PDF archive ready for download"
                leftIcon={FileText}
                showChevron
                showDivider
                onPress={() =>
                  setDataDisplayStatus('List item pressed: Monthly Summary')
                }
                testID="list-item-icon"
              />
              <AppListItem
                title="Archived Directory Entry"
                subtitle="Read-only disabled list row"
                leftIcon={User}
                badge={{ label: 'Archived', variant: 'neutral' }}
                disabled
                testID="list-item-disabled"
              />
            </AppCard>
          </View>

          <AppDivider />

          <View style={styles.subsection}>
            <AppText variant="label" color="textSecondary">
              AppTabs (Underline & Pill)
            </AppText>
            <AppTabs
              tabs={SHOWCASE_TABS}
              value={activeTab}
              onChange={next => {
                setActiveTab(next);
                setDataDisplayStatus(`Selected tab: ${next}`);
              }}
              testID="showcase-tabs-underline"
            />
            <AppTabs
              tabs={SHOWCASE_TABS}
              value={pillTab}
              onChange={next => {
                setPillTab(next);
                setDataDisplayStatus(`Selected pill tab: ${next}`);
              }}
              variant="pill"
              testID="showcase-tabs-pill"
            />
          </View>

          <AppDivider />

          <View style={styles.subsection}>
            <AppText variant="label" color="textSecondary">
              AppDataTable (Data / Loading / Empty)
            </AppText>
            <View style={styles.rowWrap}>
              <AppButton
                title="Show Data"
                size="small"
                variant={tableMode === 'data' ? 'primary' : 'outline'}
                onPress={() => setTableMode('data')}
                testID="table-mode-data"
              />
              <AppButton
                title="Show Loading"
                size="small"
                variant={tableMode === 'loading' ? 'primary' : 'outline'}
                onPress={() => setTableMode('loading')}
                testID="table-mode-loading"
              />
              <AppButton
                title="Show Empty"
                size="small"
                variant={tableMode === 'empty' ? 'primary' : 'outline'}
                onPress={() => setTableMode('empty')}
                testID="table-mode-empty"
              />
            </View>
            <AppDataTable
              columns={SAMPLE_TABLE_COLUMNS}
              data={tableMode === 'empty' ? [] : SAMPLE_TABLE_DATA}
              keyExtractor={row => row.id}
              loading={tableMode === 'loading'}
              striped
              emptyTitle="No directory entries"
              emptyDescription="Switch back to Show Data to preview rows."
              emptyActionLabel="Reload Data"
              onEmptyAction={() => setTableMode('data')}
              onRowPress={row =>
                setDataDisplayStatus(`Table row pressed: ${row.name}`)
              }
              testID="showcase-data-table"
            />
          </View>

          <AppDivider />

          <View style={styles.subsection}>
            <AppText variant="label" color="textSecondary">
              AppAccordion
            </AppText>
            <View style={styles.stackGap}>
              <AppAccordion
                title="Controlled Accordion Section"
                subtitle="Tap header to expand or collapse"
                leftIcon={FileText}
                expanded={accordionExpanded}
                onToggle={next => {
                  setAccordionExpanded(next);
                  setDataDisplayStatus(
                    `Accordion ${next ? 'expanded' : 'collapsed'}`,
                  );
                }}
                testID="showcase-accordion-controlled"
              >
                <AppText variant="bodySmall" color="textSecondary">
                  Structured details inside the expanded accordion body remain
                  accessible and reusable across feature modules.
                </AppText>
              </AppAccordion>

              <AppAccordion
                title="Uncontrolled Accordion Section"
                subtitle="Starts collapsed by default"
                testID="showcase-accordion-uncontrolled"
              >
                <AppText variant="bodySmall" color="textSecondary">
                  Secondary summary content revealed on demand.
                </AppText>
              </AppAccordion>

              <AppAccordion
                title="Disabled Accordion Section"
                subtitle="Interaction locked"
                disabled
                testID="showcase-accordion-disabled"
              >
                <AppText variant="bodySmall" color="textSecondary">
                  Hidden while disabled.
                </AppText>
              </AppAccordion>
            </View>
          </View>

          <AppDivider />

          <View style={styles.subsection}>
            <AppText variant="label" color="textSecondary">
              AppTimeline
            </AppText>
            <AppCard variant="outlined">
              <AppTimeline
                items={SAMPLE_TIMELINE_ITEMS}
                testID="showcase-timeline"
              />
            </AppCard>
          </View>
        </View>

        {/* SECTION 08: ADVANCED INTERACTION & OVERLAY COMPONENTS */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <AppText variant="h2" color="primaryDark">
              Section 08 – Advanced Interaction & Overlay Components
            </AppText>
            <AppText variant="bodySmall" color="textSecondary">
              Modals, bottom sheets, action sheets, contextual menus, tooltips,
              multi-step progress, and pagination controls.
            </AppText>
          </View>

          <View style={styles.statusBanner}>
            <AppText
              variant="bodySmall"
              weight="medium"
              color="primaryDark"
              testID="interaction-status"
            >
              {interactionStatus}
            </AppText>
          </View>

          <View style={styles.subsection}>
            <AppText variant="label" color="textSecondary">
              AppModal
            </AppText>
            <AppSwitch
              value={closeModalOnBackdrop}
              onValueChange={setCloseModalOnBackdrop}
              label="Close modal on backdrop press"
              testID="showcase-modal-backdrop-switch"
            />
            <View style={styles.rowWrap}>
              <AppButton
                title="Open Modal"
                size="small"
                onPress={() => {
                  setIsModalVisible(true);
                  setInteractionStatus('Modal opened');
                }}
                testID="showcase-open-modal"
              />
            </View>
            <AppModal
              visible={isModalVisible}
              onClose={() => {
                setIsModalVisible(false);
                setInteractionStatus('Modal closed');
              }}
              title="Sample Dialog"
              description="Reusable dialog header, scrollable content area, and footer."
              closeOnBackdropPress={closeModalOnBackdrop}
              footer={
                <View style={styles.rowWrap}>
                  <AppButton
                    title="Dismiss"
                    variant="outline"
                    size="small"
                    onPress={() => {
                      setIsModalVisible(false);
                      setInteractionStatus('Modal dismissed from footer');
                    }}
                    testID="showcase-modal-footer-dismiss"
                  />
                  <AppButton
                    title="Confirm"
                    size="small"
                    onPress={() => {
                      setIsModalVisible(false);
                      setInteractionStatus('Modal confirmed');
                    }}
                    testID="showcase-modal-footer-confirm"
                  />
                </View>
              }
              testID="showcase-modal"
            >
              <AppText variant="bodySmall" color="textSecondary">
                This dialog demonstrates accessible modal semantics, safe-area
                padding, Android hardware Back support, and configurable backdrop
                dismissal.
              </AppText>
            </AppModal>
          </View>

          <AppDivider />

          <View style={styles.subsection}>
            <AppText variant="label" color="textSecondary">
              AppBottomSheet & AppActionSheet
            </AppText>
            <View style={styles.rowWrap}>
              <AppButton
                title="Open Bottom Sheet"
                size="small"
                variant="secondary"
                onPress={() => {
                  setIsBottomSheetVisible(true);
                  setInteractionStatus('Bottom sheet opened');
                }}
                testID="showcase-open-bottom-sheet"
              />
              <AppButton
                title="Open Action Sheet"
                size="small"
                variant="outline"
                onPress={() => {
                  setIsActionSheetVisible(true);
                  setInteractionStatus('Action sheet opened');
                }}
                testID="showcase-open-action-sheet"
              />
            </View>

            <AppBottomSheet
              visible={isBottomSheetVisible}
              onClose={() => {
                setIsBottomSheetVisible(false);
                setInteractionStatus('Bottom sheet closed');
              }}
              title="Scrollable Bottom Sheet"
              subtitle="Supports long vertical lists inside safe areas"
              footer={
                <AppButton
                  title="Close Sheet"
                  fullWidth
                  onPress={() => {
                    setIsBottomSheetVisible(false);
                    setInteractionStatus('Bottom sheet closed from footer');
                  }}
                  testID="showcase-bottom-sheet-done"
                />
              }
              testID="showcase-bottom-sheet"
            >
              <View style={styles.stackGap}>
                {SHEET_SAMPLE_ITEMS.map(item => (
                  <AppListItem
                    key={item.id}
                    title={item.label}
                    subtitle={item.detail}
                    showDivider
                  />
                ))}
              </View>
            </AppBottomSheet>

            <AppActionSheet
              visible={isActionSheetVisible}
              onClose={() => setIsActionSheetVisible(false)}
              title="Choose an Action"
              description="Includes standard, disabled, destructive, and cancel options"
              actions={ACTION_SHEET_ITEMS}
              onSelect={action =>
                setInteractionStatus(`Action selected: ${action.label}`)
              }
              onCancel={() => setInteractionStatus('Action sheet cancelled')}
              testID="showcase-action-sheet"
            />
          </View>

          <AppDivider />

          <View style={styles.subsection}>
            <AppText variant="label" color="textSecondary">
              AppMenu
            </AppText>
            <AppMenu
              items={MENU_ITEMS}
              visible={isMenuVisible}
              onClose={() => setIsMenuVisible(false)}
              onSelect={item =>
                setInteractionStatus(`Menu item selected: ${item.label}`)
              }
              trigger={
                <AppButton
                  title="Open Menu"
                  size="small"
                  variant="outline"
                  leftIcon={
                    <AppIcon
                      icon={MoreVertical}
                      size="sm"
                      color={colors.primary}
                    />
                  }
                  onPress={() => setIsMenuVisible(true)}
                  testID="showcase-open-menu"
                />
              }
              testID="showcase-menu"
            />
          </View>

          <AppDivider />

          <View style={styles.subsection}>
            <AppText variant="label" color="textSecondary">
              AppTooltip (Top / Bottom / Left / Right)
            </AppText>
            <View style={styles.rowWrap}>
              <AppTooltip
                text="Tooltip positioned above the trigger"
                placement="top"
                testID="showcase-tooltip-top"
              >
                <AppCard variant="outlined" padding="sm">
                  <View style={styles.rowWrap}>
                    <AppIcon icon={HelpCircle} size="sm" color={colors.primary} />
                    <AppText variant="caption" weight="semibold">
                      Top Tooltip
                    </AppText>
                  </View>
                </AppCard>
              </AppTooltip>

              <AppTooltip
                text="Tooltip positioned below the trigger"
                placement="bottom"
                testID="showcase-tooltip-bottom"
              >
                <AppCard variant="outlined" padding="sm">
                  <View style={styles.rowWrap}>
                    <AppIcon icon={HelpCircle} size="sm" color={colors.primary} />
                    <AppText variant="caption" weight="semibold">
                      Bottom Tooltip
                    </AppText>
                  </View>
                </AppCard>
              </AppTooltip>

              <AppTooltip
                text="Tooltip positioned to the left"
                placement="left"
                testID="showcase-tooltip-left"
              >
                <AppCard variant="outlined" padding="sm">
                  <View style={styles.rowWrap}>
                    <AppIcon icon={HelpCircle} size="sm" color={colors.primary} />
                    <AppText variant="caption" weight="semibold">
                      Left Tooltip
                    </AppText>
                  </View>
                </AppCard>
              </AppTooltip>

              <AppTooltip
                text="Tooltip positioned to the right"
                placement="right"
                testID="showcase-tooltip-right"
              >
                <AppCard variant="outlined" padding="sm">
                  <View style={styles.rowWrap}>
                    <AppIcon icon={HelpCircle} size="sm" color={colors.primary} />
                    <AppText variant="caption" weight="semibold">
                      Right Tooltip
                    </AppText>
                  </View>
                </AppCard>
              </AppTooltip>
            </View>
          </View>

          <AppDivider />

          <View style={styles.subsection}>
            <AppText variant="label" color="textSecondary">
              AppStepper (Horizontal & Vertical)
            </AppText>
            <AppStepper
              steps={SHOWCASE_STEPS}
              activeStep={currentStep}
              onStepChange={index => {
                setCurrentStep(index);
                setInteractionStatus(`Stepper moved to step ${index + 1}`);
              }}
              testID="showcase-stepper-horizontal"
            />
            <View style={styles.rowWrap}>
              <AppButton
                title="Prev Step"
                size="small"
                variant="outline"
                disabled={currentStep <= 0}
                onPress={() => {
                  const next = Math.max(0, currentStep - 1);
                  setCurrentStep(next);
                  setInteractionStatus(`Stepper moved to step ${next + 1}`);
                }}
                testID="showcase-stepper-prev"
              />
              <AppButton
                title="Next Step"
                size="small"
                disabled={currentStep >= 2}
                onPress={() => {
                  const next = Math.min(2, currentStep + 1);
                  setCurrentStep(next);
                  setInteractionStatus(`Stepper moved to step ${next + 1}`);
                }}
                testID="showcase-stepper-next"
              />
            </View>

            <AppCard variant="outlined">
              <AppStepper
                steps={SHOWCASE_STEPS}
                activeStep={currentStep}
                orientation="vertical"
                onStepChange={index => {
                  setCurrentStep(index);
                  setInteractionStatus(`Stepper moved to step ${index + 1}`);
                }}
                testID="showcase-stepper-vertical"
              />
            </AppCard>
          </View>

          <AppDivider />

          <View style={styles.subsection}>
            <AppText variant="label" color="textSecondary">
              AppPagination
            </AppText>
            <AppPagination
              currentPage={currentPage}
              totalPages={12}
              maxVisiblePages={5}
              showFirstLast
              onPageChange={page => {
                setCurrentPage(page);
                setInteractionStatus(`Page changed to ${page}`);
              }}
              testID="showcase-pagination"
            />
          </View>
        </View>

        {/* SECTION 09: SPECIALIZED & UTILITY COMPONENTS */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <AppText variant="h2" color="primaryDark">
              Section 09 – Specialized & Utility Components
            </AppText>
            <AppText variant="bodySmall" color="textSecondary">
              Icon buttons, chips, international phone input, multi-box OTP
              input, date-range picker, and parent-triggered file/image pickers.
            </AppText>
          </View>

          <View style={styles.statusBanner}>
            <AppText
              variant="bodySmall"
              weight="medium"
              color="primaryDark"
              testID="specialized-status"
            >
              {specializedStatus}
            </AppText>
          </View>

          <View style={styles.subsection}>
            <AppText variant="label" color="textSecondary">
              AppIconButton (Variants, Sizes, Shapes, Disabled & Loading)
            </AppText>
            <View style={styles.rowWrap}>
              {ICON_BUTTON_VARIANTS.map(variant => (
                <AppIconButton
                  key={variant}
                  icon={Plus}
                  variant={variant}
                  accessibilityLabel={`${variant} icon button`}
                  onPress={() =>
                    setSpecializedStatus(`IconButton pressed: ${variant}`)
                  }
                  testID={`icon-btn-${variant}`}
                />
              ))}
              <AppIconButton
                icon={Check}
                variant="outline"
                shape="rounded"
                size="small"
                accessibilityLabel="Small rounded icon button"
                onPress={() => setSpecializedStatus('Small rounded pressed')}
                testID="icon-btn-small-rounded"
              />
              <AppIconButton
                icon={Trash2}
                variant="danger"
                size="large"
                disabled
                accessibilityLabel="Disabled icon button"
                testID="icon-btn-disabled"
              />
              <AppIconButton
                icon={Check}
                variant="primary"
                loading
                accessibilityLabel="Loading icon button"
                testID="icon-btn-loading"
              />
            </View>
          </View>

          <AppDivider />

          <View style={styles.subsection}>
            <AppText variant="label" color="textSecondary">
              AppChip (Variants, Semantic Colors, Selectable & Removable)
            </AppText>
            <View style={styles.rowWrap}>
              {CHIP_COLORS.map(chipColor => (
                <AppChip
                  key={chipColor}
                  label={chipColor}
                  color={chipColor}
                  variant="soft"
                  leadingIcon={Check}
                  testID={`chip-soft-${chipColor}`}
                />
              ))}
            </View>
            <View style={styles.rowWrap}>
              <AppChip
                label="Filled"
                variant="filled"
                color="primary"
                testID="chip-filled"
              />
              <AppChip
                label="Outlined"
                variant="outlined"
                color="info"
                testID="chip-outlined"
              />
              <AppChip
                label="Disabled"
                variant="outlined"
                disabled
                removable
                testID="chip-disabled"
              />
            </View>
            <View style={styles.rowWrap}>
              {['Morning', 'Afternoon', 'Night'].map(slot => {
                const isSelected = selectedChips.includes(slot);
                return (
                  <AppChip
                    key={slot}
                    label={slot}
                    color="primary"
                    variant="outlined"
                    selected={isSelected}
                    onPress={() => {
                      setSelectedChips(prev =>
                        prev.includes(slot)
                          ? prev.filter(item => item !== slot)
                          : [...prev, slot],
                      );
                      setSpecializedStatus(`Toggled chip: ${slot}`);
                    }}
                    testID={`chip-select-${slot.toLowerCase()}`}
                  />
                );
              })}
              {removableChips.map(tag => (
                <AppChip
                  key={tag}
                  label={tag}
                  color="warning"
                  variant="soft"
                  removable
                  onRemove={() => {
                    setRemovableChips(prev => prev.filter(item => item !== tag));
                    setSpecializedStatus(`Removed chip: ${tag}`);
                  }}
                  testID={`chip-remove-${tag.toLowerCase()}`}
                />
              ))}
            </View>
          </View>

          <AppDivider />

          <View style={styles.subsection}>
            <AppText variant="label" color="textSecondary">
              AppPhoneInput
            </AppText>
            <AppPhoneInput
              label="Contact Number"
              value={phoneNumber}
              countryCode={phoneCountryCode}
              onCountryChange={country => {
                setPhoneCountryCode(country.iso2);
                setSpecializedStatus(
                  `Phone country: ${country.name} (${country.callingCode})`,
                );
              }}
              onChangeText={setPhoneNumber}
              helperText={`Current prefix: ${phoneCountryCode}`}
              error={
                phoneNumber.length > 0 && phoneNumber.length < 7
                  ? 'Enter at least 7 digits for preview validation'
                  : undefined
              }
              testID="showcase-phone-input"
            />
          </View>

          <AppDivider />

          <View style={styles.subsection}>
            <AppText variant="label" color="textSecondary">
              AppOtpInput
            </AppText>
            <AppSwitch
              value={otpSecure}
              onValueChange={setOtpSecure}
              label="Mask OTP digits"
              testID="showcase-otp-secure-switch"
            />
            <AppOtpInput
              label="Verification Code"
              length={6}
              value={otpValue}
              secureTextEntry={otpSecure}
              onChange={setOtpValue}
              onComplete={code =>
                setSpecializedStatus(`OTP completed: ${code}`)
              }
              helperText={`Entered ${otpValue.length}/6 digits`}
              testID="showcase-otp-input"
            />
          </View>

          <AppDivider />

          <View style={styles.subsection}>
            <AppText variant="label" color="textSecondary">
              AppDateRangePicker
            </AppText>
            <AppDateRangePicker
              label="Active Window"
              value={dateRange}
              minimumDate={DATE_MIN}
              maximumDate={DATE_MAX}
              onChange={nextRange => {
                setDateRange(nextRange);
                setSpecializedStatus(
                  nextRange?.startDate && nextRange?.endDate
                    ? 'Date range updated'
                    : 'Date range cleared',
                );
              }}
              helperText="Composes AppDatePicker + AppModal with end >= start validation"
              testID="showcase-date-range-picker"
            />
          </View>

          <AppDivider />

          <View style={styles.subsection}>
            <AppText variant="label" color="textSecondary">
              AppFilePicker (Simulated Local Selection)
            </AppText>
            <AppFilePicker
              label="Attachments"
              files={pickedFiles}
              allowedTypes={['.pdf', '.png', 'image/*']}
              maxFileSizeBytes={500 * 1024}
              multiple
              onSelectPress={() => {
                setPickedFiles(SAMPLE_FILES);
                setSpecializedStatus('Simulated sample files attached');
              }}
              onRemoveFile={(file, index) => {
                setPickedFiles(prev => prev.filter((_, i) => i !== index));
                setSpecializedStatus(`Removed file: ${file.name}`);
              }}
              helperText="Allowed: PDF, PNG up to 500 KB (parent callback simulated in dev showcase)"
              testID="showcase-file-picker"
            />
          </View>

          <AppDivider />

          <View style={styles.subsection}>
            <AppText variant="label" color="textSecondary">
              AppImagePicker (Simulated Local Preview)
            </AppText>
            <AppImagePicker
              label="Profile Photo"
              value={pickedImage}
              maxFileSizeBytes={2 * 1024 * 1024}
              maxWidth={1920}
              maxHeight={1080}
              quality={0.85}
              onSelectPress={() => {
                setPickedImage(SAMPLE_IMAGE);
                setSpecializedStatus('Simulated sample image selected');
              }}
              onRemove={() => {
                setPickedImage(null);
                setSpecializedStatus('Selected image removed');
              }}
              helperText="Max 2 MB · Up to 1920×1080px (parent callback simulated in dev showcase)"
              testID="showcase-image-picker"
            />
          </View>

          <AppDivider />

          <View style={styles.subsection}>
            <AppText variant="label" color="textSecondary">
              AuthLayout Preview (Shared Authentication Frame)
            </AppText>
            <AppButton
              title="Open AuthLayout Preview"
              variant="secondary"
              size="small"
              onPress={() => setIsAuthLayoutPreviewVisible(true)}
              testID="showcase-open-auth-layout"
            />
            <Modal
              visible={isAuthLayoutPreviewVisible}
              animationType="slide"
              onRequestClose={() => setIsAuthLayoutPreviewVisible(false)}
              testID="showcase-auth-layout-modal"
            >
              <AuthLayout
                title="Welcome back"
                subtitle="Access your account"
                showBackButton
                onBackPress={() => setIsAuthLayoutPreviewVisible(false)}
                footer={
                  <AppButton
                    title="Close Preview"
                    variant="outline"
                    fullWidth
                    onPress={() => setIsAuthLayoutPreviewVisible(false)}
                    testID="showcase-close-auth-layout"
                  />
                }
                testID="showcase-auth-layout"
              >
                <AppText variant="bodySmall" color="textSecondary">
                  Reusable authentication layout frame with VARDAAN header,
                  decorative waves, safe area support, keyboard avoidance, and
                  responsive elevated card.
                </AppText>
              </AuthLayout>
            </Modal>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

export default AppComponentsScreen;
