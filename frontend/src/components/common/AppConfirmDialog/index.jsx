import {
  Box,
  DialogActions,
  DialogContent,
  DialogTitle,
  Typography,
} from '@mui/material';
import WarningRounded from '@mui/icons-material/WarningRounded';
import { uiStyles } from '../../../theme/tokens';
import { StyledDialog } from '../AppModal/styles';
import { AppButton } from '../AppButton';
import confirmDialogStyles from './styles';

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
  const isDanger =
    danger ||
    destructive ||
    confirmColor === 'error' ||
    confirmColor === 'warning';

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
        sx={confirmDialogStyles.titleRow}
      >
        <Box sx={confirmDialogStyles.iconBox(isDanger)}>
          <WarningRounded fontSize="small" />
        </Box>
        <Typography variant="h6" component="span" sx={uiStyles.cardTitle}>
          {title}
        </Typography>
      </DialogTitle>
      <DialogContent sx={confirmDialogStyles.content}>
        {effectiveMessage && (
          <Typography variant="body2" sx={confirmDialogStyles.message}>
            {effectiveMessage}
          </Typography>
        )}
        {children}
      </DialogContent>
      <DialogActions sx={confirmDialogStyles.actions}>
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