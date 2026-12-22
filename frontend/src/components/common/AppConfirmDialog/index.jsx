import {
  Box,
  DialogActions,
  DialogContent,
  DialogTitle,
  Typography,
} from '@mui/material';
import WarningRounded from '@mui/icons-material/WarningRounded';
import { colors, uiStyles } from '../../../theme/tokens';
import { StyledDialog } from '../AppModal/styled';
import { AppButton } from '../AppButton';

const ConfirmDialog = ({
  open,
  title = 'Are you sure?',
  message,
  description,
  confirmLabel,
  confirmText = 'Confirm',
  cancelLabel,
  cancelText = 'Cancel',
  onConfirm,
  onClose,
  onCancel,
  submitting = false,
  loading = false,
  danger = false,
  destructive = false,
  confirmColor,
  children,
}) => {
  const effectiveMessage = message || description;
  const effectiveConfirmLabel = confirmLabel || confirmText;
  const effectiveCancelLabel = cancelLabel || cancelText;
  const effectiveOnClose = onCancel || onClose;
  const isSubmitting = submitting || loading;
  const isDanger = danger || destructive || confirmColor === 'error';

  const handleClose = (event, reason) => {
    if (isSubmitting) return;
    if (effectiveOnClose) {
      effectiveOnClose(event, reason);
    }
  };

  const handleBackdropClick = (event) => {
    if (!isSubmitting && effectiveOnClose) {
      effectiveOnClose(event, 'backdropClick');
    }
  };

  return (
    <StyledDialog
      open={open}
      onClose={handleClose}
      maxWidth="xs"
      fullWidth
      aria-labelledby="confirm-dialog-title"
      slotProps={{
        backdrop: {
          onClick: handleBackdropClick,
        },
      }}
      onClick={(e) => {
        if (e.target === e.currentTarget && !isSubmitting && effectiveOnClose) {
          effectiveOnClose(e, 'backdropClick');
        }
      }}
    >
      <DialogTitle
        id="confirm-dialog-title"
        sx={{ px: 3, pt: 2.5, pb: 1.5, display: 'flex', alignItems: 'center', gap: 1.5 }}
      >
        <Box
          sx={{
            width: 36,
            height: 36,
            borderRadius: '10px',
            backgroundColor: isDanger
              ? colors.status.danger.light
              : colors.lightGrayBg,
            color: isDanger ? colors.status.danger.main : colors.primary,
            display: 'inline-flex',
            alignItems: 'center',
            justifyContent: 'center',
            flexShrink: 0,
          }}
        >
          <WarningRounded fontSize="small" />
        </Box>
        <Typography variant="h6" component="span" sx={uiStyles.cardTitle}>
          {title}
        </Typography>
      </DialogTitle>
      <DialogContent sx={{ px: 3, py: 1.5 }}>
        {effectiveMessage && (
          <Typography
            variant="body2"
            sx={{ color: colors.secondaryText, whiteSpace: 'pre-line' }}
          >
            {effectiveMessage}
          </Typography>
        )}
        {children}
      </DialogContent>
      <DialogActions sx={{ px: 3, pb: 2.5, pt: 1.5, gap: 1 }}>
        <AppButton
          onClick={effectiveOnClose}
          disabled={isSubmitting}
          variant="secondary"
        >
          {effectiveCancelLabel}
        </AppButton>
        <AppButton
          onClick={onConfirm}
          loading={isSubmitting}
          variant={isDanger ? 'danger' : 'primary'}
        >
          {effectiveConfirmLabel}
        </AppButton>
      </DialogActions>
    </StyledDialog>
  );
};

export const AppConfirmDialog = ConfirmDialog;
export { ConfirmDialog };
export default AppConfirmDialog;