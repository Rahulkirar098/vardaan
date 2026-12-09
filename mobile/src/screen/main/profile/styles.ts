import { StyleSheet } from 'react-native';
import { colors, spacing } from '../../../theme';

const CONTENT_MAX_WIDTH = 680;

const styles = StyleSheet.create({
  scrollContent: {
    flexGrow: 1,
    paddingVertical: spacing.lg,
  },
  content: {
    width: '100%',
    maxWidth: CONTENT_MAX_WIDTH,
    alignSelf: 'center',
    gap: spacing.lg,
  },
  loaderWrapper: {
    flex: 1,
    minHeight: 240,
    alignItems: 'center',
    justifyContent: 'center',
  },
  topActionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.md,
    flexWrap: 'wrap',
  },
  topSubtitle: {
    flex: 1,
    minWidth: 180,
  },
  identityCard: {
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  identityHeader: {
    alignItems: 'center',
    paddingTop: spacing.xs,
  },
  identityAvatar: {
    alignSelf: 'center',
  },
  identityName: {
    marginTop: spacing.lg,
    color: colors.primaryDark,
    textAlign: 'center',
  },
  identityPosition: {
    marginTop: spacing.xs / 2,
    color: colors.textSecondary,
    textAlign: 'center',
  },
  statusBadge: {
    alignSelf: 'center',
    marginTop: spacing.md,
  },
  metaList: {
    gap: spacing.md,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.md,
  },
  metaValue: {
    flexShrink: 1,
    textAlign: 'right',
  },
  sectionCardContent: {
    gap: spacing.lg,
  },
  sectionBlock: {
    gap: spacing.md,
  },
  fieldsList: {
    gap: spacing.md,
  },
  modulesGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  modalTabs: {
    marginBottom: spacing.md,
  },
  modalForm: {
    gap: spacing.md,
  },
  modalActions: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: spacing.sm,
    marginTop: spacing.xs,
  },
  disabledFieldInput: {
    color: colors.textPrimary,
  },
});

export default styles;
